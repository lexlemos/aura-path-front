import { create } from "zustand";
import { api, ApiError } from "@/src/services/api";
import type {
  AnalyzeResponse,
  ApiStatus,
  CalibrationRating,
  CaseItem,
  ChatAnalysisEntry,
  GraphOrientation,
  NodeFeedback,
  PlanTierId,
} from "@/src/types/legal";
import { findRootNodeId } from "@/src/utils/graphLayout";

const STORAGE_KEYS = {
  feedbacks: "aura-lex:feedbacks:v1",
  positions: "aura-lex:positions:v1",
  quota: "aura-lex:quota:v1",
  theme: "aura-lex:theme:v1",
} as const;

type PositionMap = Record<string, { x: number; y: number }>;
type PositionsByLayoutKey = Record<string, PositionMap>;

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getLayoutStorageKey(
  caseId: string,
  orientation: GraphOrientation
): string {
  return `${caseId}::${orientation}`;
}

export function getFeedbackKey(caseId: string, nodeId: string): string {
  return `${caseId}::${nodeId}`;
}

export const PLAN_LIMITS: Record<PlanTierId, number> = {
  pilot: 25,
  individual: 250,
  office: 1000,
};

interface AuraLexState {
  // API & Status
  apiStatus: ApiStatus;
  apiMessage: string | null;
  error: string | null;

  // Cases & Graph Selection
  cases: CaseItem[];
  activeCaseId: string | null;
  selectedNodeId: string | null;
  searchQuery: string;
  orientation: GraphOrientation;
  focusNodeId: string | null;
  focusNodeNonce: number;

  // Loading states
  isLoadingCases: boolean;
  isCreatingCase: boolean;
  deletingCaseId: string | null;
  isAnalyzing: boolean;

  // BMC: Quota & Calibration Feedback & Session Chat (local-first)
  theme: "dark" | "light";
  planId: PlanTierId;
  sessionQueries: number;
  extraCredits: number;
  feedbackByNodeKey: Record<string, NodeFeedback>;
  savedPositionsByLayoutKey: PositionsByLayoutKey;
  chatHistoryByCase: Record<string, ChatAnalysisEntry[]>;

  // Actions
  hydrateLocalState: () => void;
  toggleTheme: () => void;
  clearError: () => void;
  setSearchQuery: (query: string) => void;
  setOrientation: (orientation: GraphOrientation) => void;

  checkHealth: () => Promise<void>;
  fetchCases: () => Promise<void>;
  selectCase: (caseId: string) => Promise<void>;
  selectNode: (nodeId: string | null) => void;
  focusNode: (nodeId: string) => void;

  createCase: (title: string) => Promise<CaseItem | null>;
  deleteCase: (caseId: string) => Promise<boolean>;
  analyzePrompt: (prompt: string) => Promise<AnalyzeResponse | null>;

  submitFeedback: (
    caseId: string,
    nodeId: string,
    rating: CalibrationRating,
    comment?: string
  ) => void;
  saveNodePosition: (
    caseId: string,
    nodeId: string,
    position: { x: number; y: number }
  ) => void;
  resetCaseLayout: (caseId: string) => void;

  setPlanId: (planId: PlanTierId) => void;
  addExtraCredits: (amount: number) => void;
  incrementSessionQueries: () => void;
}

export const useAuraLexStore = create<AuraLexState>((set, get) => ({
  apiStatus: "checking",
  apiMessage: null,
  error: null,

  cases: [],
  activeCaseId: null,
  selectedNodeId: null,
  searchQuery: "",
  orientation: "TB",
  focusNodeId: null,
  focusNodeNonce: 0,

  isLoadingCases: true,
  isCreatingCase: false,
  deletingCaseId: null,
  isAnalyzing: false,

  theme: "dark",
  planId: "pilot",
  sessionQueries: 0,
  extraCredits: 0,
  feedbackByNodeKey: {},
  savedPositionsByLayoutKey: {},
  chatHistoryByCase: {},

  hydrateLocalState: () => {
    const feedbacks = safeReadJson<Record<string, NodeFeedback>>(
      STORAGE_KEYS.feedbacks,
      {}
    );
    const positions = safeReadJson<PositionsByLayoutKey>(
      STORAGE_KEYS.positions,
      {}
    );
    const quota = safeReadJson<{
      planId?: PlanTierId;
      sessionQueries?: number;
      extraCredits?: number;
    }>(STORAGE_KEYS.quota, {});

    let savedTheme: "dark" | "light" = "dark";
    if (typeof window !== "undefined") {
      try {
        savedTheme =
          window.localStorage.getItem(STORAGE_KEYS.theme) === "light"
            ? "light"
            : "dark";
      } catch {
        savedTheme = "dark";
      }
    }

    set({
      theme: savedTheme,
      feedbackByNodeKey: feedbacks,
      savedPositionsByLayoutKey: positions,
      planId: quota.planId ?? "pilot",
      sessionQueries: quota.sessionQueries ?? 0,
      extraCredits: quota.extraCredits ?? 0,
    });
  },

  toggleTheme: () => {
    set((state) => {
      const next = state.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEYS.theme, next);
        } catch {
          // Ignore storage errors
        }
      }
      return { theme: next };
    });
  },

  clearError: () => set({ error: null }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setOrientation: (orientation) => set({ orientation }),

  checkHealth: async () => {
    try {
      const res = await api.checkHealth();
      set({
        apiStatus: res.status === "ok" ? "online" : "offline",
        apiMessage: res.message,
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Não foi possível verificar o status da API.";
      set({
        apiStatus: "offline",
        apiMessage: message,
      });
    }
  },

  fetchCases: async () => {
    set({ isLoadingCases: true, error: null });
    try {
      const cases = await api.getCases();
      const { activeCaseId, selectedNodeId } = get();

      const existingActive = activeCaseId
        ? cases.find((c) => c.id === activeCaseId) ?? null
        : null;
      const nextActiveCase = existingActive ?? cases[0] ?? null;

      let nextSelectedNodeId: string | null = null;
      if (nextActiveCase) {
        const nodeStillExists =
          selectedNodeId &&
          nextActiveCase.nodes.some((n) => n.id === selectedNodeId);
        nextSelectedNodeId = nodeStillExists
          ? selectedNodeId
          : findRootNodeId(nextActiveCase);
      }

      set({
        cases,
        activeCaseId: nextActiveCase?.id ?? null,
        selectedNodeId: nextSelectedNodeId,
        isLoadingCases: false,
        apiStatus: "online",
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Erro ao carregar a carteira de casos.";
      set({
        isLoadingCases: false,
        error: message,
        apiStatus:
          err instanceof ApiError && (err.isNetworkError || err.status >= 500)
            ? "offline"
            : get().apiStatus,
      });
    }
  },

  selectCase: async (caseId) => {
    const localCase = get().cases.find((c) => c.id === caseId) ?? null;
    if (localCase) {
      set({
        activeCaseId: caseId,
        selectedNodeId: findRootNodeId(localCase),
        error: null,
      });
    }

    try {
      const freshCase = await api.getCaseById(caseId);
      set((state) => ({
        cases: state.cases.map((c) => (c.id === caseId ? freshCase : c)),
        activeCaseId: caseId,
        selectedNodeId:
          state.activeCaseId === caseId &&
          state.selectedNodeId &&
          freshCase.nodes.some((n) => n.id === state.selectedNodeId)
            ? state.selectedNodeId
            : findRootNodeId(freshCase),
      }));
    } catch (err) {
      if (err instanceof ApiError) {
        set({ error: err.message });
      }
    }
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  focusNode: (nodeId) =>
    set((state) => ({
      selectedNodeId: nodeId,
      focusNodeId: nodeId,
      focusNodeNonce: state.focusNodeNonce + 1,
    })),

  createCase: async (title) => {
    const trimmed = title.trim();
    if (!trimmed) return null;

    set({ isCreatingCase: true, error: null });
    try {
      const created = await api.createCase({ title: trimmed });
      const rootId = findRootNodeId(created);
      set((state) => ({
        cases: [created, ...state.cases],
        activeCaseId: created.id,
        selectedNodeId: rootId,
        focusNodeId: rootId,
        focusNodeNonce: state.focusNodeNonce + 1,
        isCreatingCase: false,
        apiStatus: "online",
      }));
      return created;
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Não foi possível criar o novo caso.";
      set({ isCreatingCase: false, error: message });
      return null;
    }
  },

  deleteCase: async (caseId) => {
    set({ deletingCaseId: caseId, error: null });
    try {
      await api.deleteCase(caseId);
      set((state) => {
        const remaining = state.cases.filter((c) => c.id !== caseId);
        const wasActive = state.activeCaseId === caseId;
        const nextActive = wasActive
          ? remaining[0] ?? null
          : remaining.find((c) => c.id === state.activeCaseId) ?? null;

        const cleanedPositions: PositionsByLayoutKey = {};
        for (const [k, v] of Object.entries(state.savedPositionsByLayoutKey)) {
          if (!k.startsWith(`${caseId}::`)) {
            cleanedPositions[k] = v;
          }
        }
        safeWriteJson(STORAGE_KEYS.positions, cleanedPositions);

        const nextHistory = { ...state.chatHistoryByCase };
        delete nextHistory[caseId];

        return {
          cases: remaining,
          activeCaseId: nextActive?.id ?? null,
          selectedNodeId: wasActive
            ? findRootNodeId(nextActive)
            : state.selectedNodeId,
          deletingCaseId: null,
          savedPositionsByLayoutKey: cleanedPositions,
          chatHistoryByCase: nextHistory,
        };
      });
      return true;
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Não foi possível excluir o caso.";
      set({ deletingCaseId: null, error: message });
      return false;
    }
  },

  analyzePrompt: async (prompt) => {
    const trimmed = prompt.trim();
    const { activeCaseId, cases, selectedNodeId } = get();
    if (!trimmed || !activeCaseId) return null;

    const activeCase = cases.find((c) => c.id === activeCaseId);
    if (!activeCase) return null;

    const parentNodeId = selectedNodeId ?? findRootNodeId(activeCase);
    if (!parentNodeId) return null;

    const parentNode = activeCase.nodes.find((n) => n.id === parentNodeId);
    const parentNodeTitle = parentNode?.title ?? "Nó Inicial";

    set({ isAnalyzing: true, error: null });

    try {
      const result = await api.analyzeCase(activeCaseId, {
        prompt: trimmed,
        parent_node_id: parentNodeId,
      });

      set((state) => {
        const updatedCases = state.cases.map((c) => {
          if (c.id !== activeCaseId) return c;
          const nodeExists = c.nodes.some((n) => n.id === result.node.id);
          const edgeExists = c.edges.some((e) => e.id === result.edge.id);
          return {
            ...c,
            nodes: nodeExists ? c.nodes : [...c.nodes, result.node],
            edges: edgeExists ? c.edges : [...c.edges, result.edge],
          };
        });

        const nextQueries = state.sessionQueries + 1;
        safeWriteJson(STORAGE_KEYS.quota, {
          planId: state.planId,
          sessionQueries: nextQueries,
          extraCredits: state.extraCredits,
        });

        const entry: ChatAnalysisEntry = {
          id: `${result.node.id}-${Date.now()}`,
          caseId: activeCaseId,
          parentNodeId,
          parentNodeTitle,
          prompt: trimmed,
          node: result.node,
          edge: result.edge,
          createdAt: new Date().toISOString(),
        };

        const existingHistory = state.chatHistoryByCase[activeCaseId] ?? [];

        return {
          cases: updatedCases,
          selectedNodeId: result.node.id,
          focusNodeId: result.node.id,
          focusNodeNonce: state.focusNodeNonce + 1,
          isAnalyzing: false,
          sessionQueries: nextQueries,
          apiStatus: "online",
          chatHistoryByCase: {
            ...state.chatHistoryByCase,
            [activeCaseId]: [...existingHistory, entry],
          },
        };
      });

      return result;
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Erro ao analisar a tese jurídica com a IA.";
      set({ isAnalyzing: false, error: message });
      return null;
    }
  },

  submitFeedback: (caseId, nodeId, rating, comment) => {
    const key = getFeedbackKey(caseId, nodeId);
    const feedback: NodeFeedback = {
      caseId,
      nodeId,
      rating,
      comment: comment?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    // TODO: enviar para POST /feedback quando disponível no backend
    set((state) => {
      const next = {
        ...state.feedbackByNodeKey,
        [key]: feedback,
      };
      safeWriteJson(STORAGE_KEYS.feedbacks, next);
      return { feedbackByNodeKey: next };
    });
  },

  saveNodePosition: (caseId, nodeId, position) => {
    const { orientation } = get();
    const layoutKey = getLayoutStorageKey(caseId, orientation);
    set((state) => {
      const currentMap = state.savedPositionsByLayoutKey[layoutKey] ?? {};
      const next: PositionsByLayoutKey = {
        ...state.savedPositionsByLayoutKey,
        [layoutKey]: {
          ...currentMap,
          [nodeId]: position,
        },
      };
      safeWriteJson(STORAGE_KEYS.positions, next);
      return { savedPositionsByLayoutKey: next };
    });
  },

  resetCaseLayout: (caseId) => {
    const { orientation } = get();
    const layoutKey = getLayoutStorageKey(caseId, orientation);
    set((state) => {
      const next = { ...state.savedPositionsByLayoutKey };
      delete next[layoutKey];
      safeWriteJson(STORAGE_KEYS.positions, next);
      return { savedPositionsByLayoutKey: next };
    });
  },

  setPlanId: (planId) => {
    set((state) => {
      safeWriteJson(STORAGE_KEYS.quota, {
        planId,
        sessionQueries: state.sessionQueries,
        extraCredits: state.extraCredits,
      });
      return { planId };
    });
  },

  addExtraCredits: (amount) => {
    set((state) => {
      const nextCredits = state.extraCredits + amount;
      safeWriteJson(STORAGE_KEYS.quota, {
        planId: state.planId,
        sessionQueries: state.sessionQueries,
        extraCredits: nextCredits,
      });
      return { extraCredits: nextCredits };
    });
  },

  incrementSessionQueries: () => {
    set((state) => {
      const nextQueries = state.sessionQueries + 1;
      safeWriteJson(STORAGE_KEYS.quota, {
        planId: state.planId,
        sessionQueries: nextQueries,
        extraCredits: state.extraCredits,
      });
      return { sessionQueries: nextQueries };
    });
  },
}));

export { STORAGE_KEYS };
