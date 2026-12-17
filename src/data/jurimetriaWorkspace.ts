import type { PerguntarResult, Relator } from "@/src/services/api";

export interface JurimetricContext {
  turma: string;
  relator: string;
  periodo?: string;
}

export interface MessageReportDetail {
  reason: string;
  details?: string;
  reportedAt: string;
}

export interface WorkspaceMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  result?: PerguntarResult;
  rapido?: boolean;
  error?: {
    message: string;
    retryPrompt: string;
    retryRapido: boolean;
  };
  context: JurimetricContext;
  createdAt: string;
  feedback?: "useful" | "reported";
  reportDetail?: MessageReportDetail;
}

export interface ConsultationSession {
  id: string;
  title: string;
  context: JurimetricContext;
  messages: WorkspaceMessage[];
  updatedAt: string;
}

export const ALL_TURMAS_LABEL = "Todas as turmas";
export const ALL_RELATORES_LABEL = "Todos os relatores";

export const HISTORY_STORAGE_KEY = "aura-lex:consultations:v2";
const EMPTY_SESSIONS: ConsultationSession[] = [];

let cachedSessionsRaw: string | null | undefined;
let cachedSessionsSnapshot: ConsultationSession[] = EMPTY_SESSIONS;
const sessionListeners = new Set<() => void>();

export function subscribeSessions(listener: () => void): () => void {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

export function getSessionsSnapshot(): ConsultationSession[] {
  if (typeof window === "undefined") return EMPTY_SESSIONS;
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedSessionsRaw) return cachedSessionsSnapshot;
    cachedSessionsRaw = raw;
    if (!raw) {
      cachedSessionsSnapshot = EMPTY_SESSIONS;
      return cachedSessionsSnapshot;
    }
    const parsed = JSON.parse(raw);
    cachedSessionsSnapshot = Array.isArray(parsed)
      ? (parsed as ConsultationSession[])
      : EMPTY_SESSIONS;
    return cachedSessionsSnapshot;
  } catch {
    return EMPTY_SESSIONS;
  }
}

export function getServerSessionsSnapshot(): ConsultationSession[] {
  return EMPTY_SESSIONS;
}

export function updateSavedSessions(
  updater: (prev: ConsultationSession[]) => ConsultationSession[]
): void {
  const next = updater(getSessionsSnapshot());
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(HISTORY_STORAGE_KEY, serialized);
      cachedSessionsRaw = serialized;
      cachedSessionsSnapshot = next;
    } catch {
      cachedSessionsSnapshot = next;
    }
  }
  sessionListeners.forEach((listener) => listener());
}

export const DEFAULT_CONTEXT: JurimetricContext = {
  turma: "",
  relator: "",
};

export const EXAMPLE_PROMPTS = [
  {
    id: "transporte-aereo",
    text: "Qual relator mais reconhece dano moral em transporte aéreo?",
  },
  {
    id: "negativacao-indevida",
    text: "Qual é a média de condenação por negativação indevida nas turmas recursais?",
  },
  {
    id: "comparativo-turmas",
    text: "Compare o padrão decisório entre a Primeira e a Segunda Turma Recursal em atraso de voo.",
  },
] as const;

export const LOADING_STEPS = [
  "1. Buscando decisões públicas nas Turmas Recursais...",
  "2. Analisando padrão decisório...",
  "3. Vinculando processos oficiais...",
] as const;

const LOWERCASE_WORDS = new Set([
  "da",
  "de",
  "do",
  "das",
  "dos",
  "e",
  "em",
  "na",
  "no",
  "nas",
  "nos",
  "para",
  "por",
]);

export function formatTitleCasePtBr(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  return trimmed
    .toLocaleLowerCase("pt-BR")
    .split(/\s+/)
    .map((word, index) => {
      if (index > 0 && LOWERCASE_WORDS.has(word)) {
        return word;
      }
      return word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1);
    })
    .join(" ");
}

export function formatDatePtBr(raw: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return "";

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    return trimmed;
  }

  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${day}/${month}/${year}`;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const day = String(parsed.getUTCDate()).padStart(2, "0");
    const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
    const year = parsed.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }

  return trimmed;
}

export function computePeriodoLabel(relatores: Relator[]): string | undefined {
  if (relatores.length === 0) return undefined;
  const starts = relatores
    .map((r) => r.primeira_data?.trim())
    .filter((d): d is string => Boolean(d))
    .sort();
  const ends = relatores
    .map((r) => r.ultima_data?.trim())
    .filter((d): d is string => Boolean(d))
    .sort();

  const first = starts[0];
  const last = ends[ends.length - 1];
  if (!first || !last) return undefined;
  return `${formatDatePtBr(first)} a ${formatDatePtBr(last)}`;
}

export function formatContextSummary(context: JurimetricContext): string {
  if (context.relator && context.turma) {
    return `${formatTitleCasePtBr(context.relator)} • ${formatTitleCasePtBr(
      context.turma
    )}`;
  }
  if (context.relator) {
    return formatTitleCasePtBr(context.relator);
  }
  if (context.turma) {
    return formatTitleCasePtBr(context.turma);
  }
  return "Turmas Recursais";
}

export function buildDemoSession(): ConsultationSession {
  const context: JurimetricContext = {
    turma: "PRIMEIRA TURMA RECURSAL",
    relator: "",
  };
  const prompt =
    "Qual relator mais reconhece dano moral em transporte aéreo?";
  const now = new Date().toISOString();

  return {
    id: "exemplo-turmas-recursais",
    title: "Dano moral em transporte aéreo nas Turmas Recursais",
    context,
    updatedAt: now,
    messages: [
      {
        id: "demo-user-1",
        role: "user",
        content: prompt,
        context,
        createdAt: now,
      },
      {
        id: "demo-assistant-1",
        role: "assistant",
        content: prompt,
        context,
        rapido: false,
        createdAt: now,
        result: {
          markdown: [
            "### Padrão decisório em transporte aéreo",
            "",
            "Nas decisões públicas analisadas das Turmas Recursais, há **elevada taxa de procedência** em casos de atraso superior a 4 horas, cancelamento sem reacomodação tempestiva ou extravio de bagagem.",
            "",
            "- **Faixa indenizatória recorrente:** entre R$ 4.000 e R$ 8.000 por passageiro, variando conforme a duração do atraso e a comprovação de perda de compromisso.",
            "- **Fundamento predominante:** falha na prestação do serviço (art. 14 do CDC) e ausência de prova de assistência material adequada (Resolução nº 400 da ANAC).",
            "",
            "Processos representativos analisados: 0012345-67.2025.8.25.0001 e 0098765-43.2025.8.25.0001.",
          ].join("\n"),
          fontes: [
            { numero: "0012345-67.2025.8.25.0001" },
            { numero: "0098765-43.2025.8.25.0001" },
          ],
          metadados: {
            decisoesAnalisadas: 18,
          },
        },
      },
    ],
  };
}
