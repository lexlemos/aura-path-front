import type {
  AnalyzeRequest,
  AnalyzeResponse,
  CaseItem,
  CreateCaseRequest,
  DeleteResponse,
  HealthResponse,
} from "@/src/types/legal";

// Todas as chamadas do navegador devem passar pelo proxy local (/api/*)
// para evitar bloqueio de CORS no domínio do Modal.
const API_URL = "/api";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";

const DEFAULT_TIMEOUT_MS = 20_000;
const PERGUNTAR_TIMEOUT_MS = 65_000;

export const CNJ_PROCESS_REGEX = /\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}/g;

export interface SaudeResponse {
  ok: boolean;
  decisoes: number;
  relatores: number;
  modelo: string;
}

export interface Relator {
  relator: string;
  turma: string;
  casos: number;
  primeira_data: string;
  ultima_data: string;
}

export interface FonteProcesso {
  numero: string;
  url?: string;
}

export interface PerguntarMetadados {
  modelo?: string;
  tempoSegundos?: number;
  decisoesAnalisadas?: number;
}

export interface PerguntarResult {
  markdown: string;
  fontes: FonteProcesso[];
  aviso?: string;
  metadados: PerguntarMetadados;
  camposLegiveis?: Array<{ titulo: string; valor: string }>;
}

export class ApiError extends Error {
  status: number;
  isTimeout: boolean;
  isNetworkError: boolean;

  constructor(
    message: string,
    options: { status?: number; isTimeout?: boolean; isNetworkError?: boolean } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.isTimeout = options.isTimeout ?? false;
    this.isNetworkError = options.isNetworkError ?? false;
  }
}

function buildFriendlyErrorMessage(status: number, detail?: string): string {
  if (detail && detail.trim().length > 0) {
    return detail;
  }
  switch (status) {
    case 401:
    case 403:
      return "Chave de acesso da API inválida ou ausente. Verifique NEXT_PUBLIC_API_KEY no arquivo .env.local.";
    case 404:
      return "Endpoint não encontrado na API (erro 404).";
    case 422:
      return "Os dados enviados são inválidos. Revise a consulta e tente novamente.";
    case 500:
      return "Erro interno ao processar a consulta jurimétrica (erro 500).";
    case 502:
    case 503:
      return "A base jurimétrica está inicializando ou temporariamente indisponível. Tente novamente em instantes.";
    case 504:
      return "A consulta excedeu o tempo limite de resposta. Tente novamente ou ative o Modo rápido.";
    default:
      return `Falha na comunicação com a API (código ${status}).`;
  }
}

function extractErrorDetail(parsed: unknown, rawText?: string): string | undefined {
  if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.detail === "string" && obj.detail.trim()) {
      return obj.detail.trim();
    }
    if (Array.isArray(obj.detail)) {
      const messages = obj.detail
        .map((item) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            const entry = item as { loc?: unknown[]; msg?: unknown };
            const loc = Array.isArray(entry.loc)
              ? entry.loc.map(String).join(".")
              : "";
            const msg = typeof entry.msg === "string" ? entry.msg : "";
            return loc && msg ? `${loc}: ${msg}` : msg || loc;
          }
          return "";
        })
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join(" | ");
      }
    }
    if (typeof obj.message === "string" && obj.message.trim()) {
      return obj.message.trim();
    }
    if (typeof obj.erro === "string" && obj.erro.trim()) {
      return obj.erro.trim();
    }
    if (typeof obj.error === "string" && obj.error.trim()) {
      return obj.error.trim();
    }
  }
  if (rawText && rawText.trim().length > 0) {
    return rawText.trim().slice(0, 300);
  }
  return undefined;
}

function extractCnjNumbers(text: string): string[] {
  const matches = text.match(CNJ_PROCESS_REGEX);
  if (!matches) return [];
  return Array.from(new Set(matches));
}

function mergeFontes(
  rawSources: unknown,
  textToScan: string
): FonteProcesso[] {
  const byNumber = new Map<string, FonteProcesso>();

  const register = (numeroRaw: string, url?: string) => {
    const numero = numeroRaw.replace(/^Proc\.?\s*/i, "").trim();
    if (!numero) return;
    const existing = byNumber.get(numero);
    if (!existing) {
      byNumber.set(numero, { numero, url });
    } else if (!existing.url && url) {
      byNumber.set(numero, { numero, url });
    }
  };

  if (Array.isArray(rawSources)) {
    for (const item of rawSources) {
      if (typeof item === "string") {
        const cnjs = extractCnjNumbers(item);
        if (cnjs.length > 0) {
          cnjs.forEach((n) => register(n));
        } else {
          register(item);
        }
      } else if (item && typeof item === "object") {
        const obj = item as Record<string, unknown>;
        const rawUrl =
          typeof obj.url === "string" && obj.url.trim()
            ? obj.url.trim()
            : typeof obj.link === "string" && obj.link.trim()
            ? obj.link.trim()
            : undefined;
        const rawNum =
          obj.numero ??
          obj.processo ??
          obj.numero_processo ??
          obj.cnj ??
          obj.id;
        if (typeof rawNum === "string" && rawNum.trim()) {
          register(rawNum, rawUrl);
        }
      }
    }
  }

  for (const numero of extractCnjNumbers(textToScan)) {
    register(numero);
  }

  return Array.from(byNumber.values());
}

function formatReadableKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatReadableValue(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => formatReadableValue(item))
      .filter(Boolean)
      .map((line) => `- ${line}`)
      .join("\n");
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== null && v !== undefined && v !== "")
      .map(([k, v]) => `${formatReadableKey(k)}: ${formatReadableValue(v)}`)
      .join("\n");
  }
  return "";
}

function pickNumber(
  obj: Record<string, unknown>,
  keys: string[]
): number | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "number" && Number.isFinite(val)) {
      return val;
    }
  }
  return undefined;
}

export function normalizarRespostaPerguntar(raw: unknown): PerguntarResult {
  if (typeof raw === "string") {
    const markdown = raw.trim();
    return {
      markdown,
      fontes: mergeFontes(undefined, markdown),
      metadados: {},
    };
  }

  if (!raw || typeof raw !== "object") {
    return {
      markdown: "",
      fontes: [],
      metadados: {},
    };
  }

  const obj = raw as Record<string, unknown>;

  const primaryTextKeys = [
    "resposta",
    "answer",
    "texto",
    "content",
    "resultado",
    "analise",
    "mensagem",
  ];

  let markdown = "";
  for (const key of primaryTextKeys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim().length > 0) {
      markdown = val.trim();
      break;
    }
  }

  const aviso =
    typeof obj.aviso === "string" && obj.aviso.trim()
      ? obj.aviso.trim()
      : typeof obj.nota === "string" && obj.nota.trim()
      ? obj.nota.trim()
      : undefined;

  const metadados: PerguntarMetadados = {
    modelo:
      typeof obj.modelo === "string"
        ? obj.modelo
        : typeof obj.model === "string"
        ? obj.model
        : undefined,
    tempoSegundos: pickNumber(obj, [
      "tempo_s",
      "tempo_segundos",
      "tempo",
      "duracao_s",
      "latency_s",
    ]),
    decisoesAnalisadas: pickNumber(obj, [
      "decisoes_analisadas",
      "sentencas_analisadas",
      "total_decisoes",
      "decisoes_encontradas",
      "casos_analisados",
      "n_decisoes",
    ]),
  };

  const rawSources =
    obj.fontes ?? obj.processos ?? obj.referencias ?? obj.citacoes;

  let camposLegiveis: Array<{ titulo: string; valor: string }> | undefined;
  let textForCnjScan = markdown;

  if (!markdown) {
    const ignored = new Set([
      "ok",
      "aviso",
      "nota",
      "modelo",
      "model",
      "tempo_s",
      "tempo_segundos",
      "tempo",
      "duracao_s",
      "latency_s",
      "decisoes_analisadas",
      "sentencas_analisadas",
      "total_decisoes",
      "decisoes_encontradas",
      "casos_analisados",
      "n_decisoes",
      "fontes",
      "processos",
      "referencias",
      "citacoes",
    ]);

    const pairs: Array<{ titulo: string; valor: string }> = [];
    for (const [key, val] of Object.entries(obj)) {
      if (ignored.has(key) || val === null || val === undefined || val === "") {
        continue;
      }
      const formatted = formatReadableValue(val);
      if (formatted) {
        pairs.push({ titulo: formatReadableKey(key), valor: formatted });
        textForCnjScan += `\n${formatted}`;
      }
    }
    if (pairs.length > 0) {
      camposLegiveis = pairs;
    }
  }

  const fontes = mergeFontes(rawSources, textForCnjScan);

  return {
    markdown,
    fontes,
    aviso,
    metadados,
    camposLegiveis,
  };
}

async function request<T>(
  endpoint: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  options: { includeApiKey?: boolean; allowTextFallback?: boolean } = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const url = `${API_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const headers: Record<string, string> = {
    Accept: "application/json, text/plain, */*",
    ...(init.headers as Record<string, string> | undefined),
  };

  if (options.includeApiKey && API_KEY) {
    headers["x-api-key"] = API_KEY;
  }

  try {
    const response = await fetch(url, {
      ...init,
      headers,
      cache: "no-store",
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: unknown = null;

    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = options.allowTextFallback ? rawText : null;
      }
    }

    if (!response.ok) {
      const detail = extractErrorDetail(parsed, rawText);
      throw new ApiError(buildFriendlyErrorMessage(response.status, detail), {
        status: response.status,
      });
    }

    return (parsed ?? rawText) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(
        "A consulta excedeu o tempo limite de 65 segundos (a API pode estar em cold start). Tente novamente em instantes.",
        { status: 504, isTimeout: true }
      );
    }

    throw new ApiError(
      "Não foi possível conectar à API do Aura Lex. Verifique sua conexão e tente novamente.",
      { status: 0, isNetworkError: true }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function verificarSaude(): Promise<SaudeResponse> {
  return request<SaudeResponse>(
    "/saude",
    { method: "GET" },
    25_000,
    { includeApiKey: false }
  );
}

export async function buscarRelatores(): Promise<Relator[]> {
  const data = await request<Relator[] | { relatores?: Relator[] }>(
    "/relatores",
    { method: "GET" },
    25_000,
    { includeApiKey: true }
  );

  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === "object" && Array.isArray(data.relatores)) {
    return data.relatores;
  }
  return [];
}

export async function enviarPergunta(
  pergunta: string,
  rapido = false
): Promise<PerguntarResult> {
  const raw = await request<unknown>(
    "/perguntar",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pergunta: String(pergunta),
        rapido: Boolean(rapido),
      }),
    },
    PERGUNTAR_TIMEOUT_MS,
    { includeApiKey: true, allowTextFallback: true }
  );

  return normalizarRespostaPerguntar(raw);
}

// Mantido para compatibilidade com módulos legados do store
export const api = {
  checkHealth(): Promise<HealthResponse> {
    return request<HealthResponse>("/health", { method: "GET" }, 8_000);
  },

  getCases(): Promise<CaseItem[]> {
    return request<CaseItem[]>("/cases", { method: "GET" });
  },

  getCaseById(caseId: string): Promise<CaseItem> {
    return request<CaseItem>(`/cases/${encodeURIComponent(caseId)}`, {
      method: "GET",
    });
  },

  createCase(payload: CreateCaseRequest): Promise<CaseItem> {
    return request<CaseItem>("/cases", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  deleteCase(caseId: string): Promise<DeleteResponse> {
    return request<DeleteResponse>(`/cases/${encodeURIComponent(caseId)}`, {
      method: "DELETE",
    });
  },

  analyzeCase(
    caseId: string,
    payload: AnalyzeRequest
  ): Promise<AnalyzeResponse> {
    return request<AnalyzeResponse>(
      `/cases/${encodeURIComponent(caseId)}/analyze`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      PERGUNTAR_TIMEOUT_MS
    );
  },
};
