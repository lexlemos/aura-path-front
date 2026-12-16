import type {
  AnalyzeRequest,
  AnalyzeResponse,
  CaseItem,
  CreateCaseRequest,
  DeleteResponse,
  HealthResponse,
} from "@/src/types/legal";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_VITE_API_URL ||
  "/api"
).replace(/\/+$/, "");

const DEFAULT_TIMEOUT_MS = 15_000;
const ANALYZE_TIMEOUT_MS = 45_000;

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
    case 404:
      return "Recurso não encontrado no servidor (erro 404).";
    case 422:
      return "Os dados enviados são inválidos. Verifique os campos e tente novamente.";
    case 500:
      return "Erro interno no servidor ao processar a solicitação jurídica (erro 500).";
    case 503:
    case 502:
      return "A API do Aura Lex está offline ou reiniciando no momento.";
    case 504:
      return "O modelo de IA ultrapassou o tempo limite de resposta.";
    default:
      return `Falha na comunicação com a API (código ${status}).`;
  }
}

async function request<T>(
  endpoint: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...init.headers,
      },
      cache: "no-store",
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: unknown = null;

    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const detail =
        parsed &&
        typeof parsed === "object" &&
        "detail" in parsed &&
        typeof (parsed as { detail?: unknown }).detail === "string"
          ? (parsed as { detail: string }).detail
          : undefined;

      throw new ApiError(buildFriendlyErrorMessage(response.status, detail), {
        status: response.status,
      });
    }

    return parsed as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(
        "A análise excedeu o tempo limite (45s). Se o provedor de IA estiver em cold start, tente novamente.",
        { status: 504, isTimeout: true }
      );
    }

    throw new ApiError(
      "Não foi possível conectar ao servidor Aura Lex. Verifique se o backend FastAPI está ativo.",
      { status: 0, isNetworkError: true }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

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
        body: JSON.stringify(payload),
      },
      ANALYZE_TIMEOUT_MS
    );
  },
};

/*
 * Extensibilidade futura:
 * Quando o backend expuser endpoints REST jurimétricos de Juízes/Varas
 * (DataJud / STJ / TJDFT), adicione os métodos tipados aqui (ex.: getCourtStats).
 */
