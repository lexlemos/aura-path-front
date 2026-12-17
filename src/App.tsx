"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Flag,
  Info,
  Loader2,
  RefreshCw,
  ThumbsUp,
  Zap,
} from "lucide-react";
import {
  AuraLexShell,
  type HealthState,
} from "@/src/components/AuraLexShell";
import { ReportInaccuracyModal } from "@/src/components/ReportInaccuracyModal";
import {
  ALL_RELATORES_LABEL,
  ALL_TURMAS_LABEL,
  buildDemoSession,
  computePeriodoLabel,
  DEFAULT_CONTEXT,
  EXAMPLE_PROMPTS,
  formatContextSummary,
  formatDatePtBr,
  formatTitleCasePtBr,
  getServerSessionsSnapshot,
  getSessionsSnapshot,
  LOADING_STEPS,
  subscribeSessions,
  updateSavedSessions,
  type ConsultationSession,
  type JurimetricContext,
  type MessageReportDetail,
  type WorkspaceMessage,
} from "@/src/data/jurimetriaWorkspace";
import {
  getServerUserProfileSnapshot,
  getUserProfileSnapshot,
  subscribeUserProfile,
} from "@/src/data/userProfile";
import {
  ApiError,
  buscarRelatores,
  enviarPergunta,
  verificarSaude,
  type Relator,
} from "@/src/services/api";
import { useAuraLexStore } from "@/src/store/store";

let idCounter = 0;
function createId(prefix: string): string {
  idCounter += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${idCounter}`;
}

function deriveSessionTitle(prompt: string): string {
  const cleaned = prompt.trim().replace(/\s+/g, " ");
  if (cleaned.length <= 54) return cleaned;
  return `${cleaned.slice(0, 51).trimEnd()}...`;
}

function formatResultForCopy(message: WorkspaceMessage): string {
  const result = message.result;
  if (!result) return message.content;
  const lines: string[] = [
    `Aura Lex — ${formatContextSummary(message.context)}`,
  ];
  if (result.aviso) {
    lines.push(`Nota: ${result.aviso}`);
  }
  if (result.markdown) {
    lines.push("", result.markdown);
  }
  if (result.camposLegiveis && result.camposLegiveis.length > 0) {
    for (const campo of result.camposLegiveis) {
      lines.push("", `${campo.titulo}:`, campo.valor);
    }
  }
  if (result.fontes.length > 0) {
    lines.push(
      "",
      "Processos citados:",
      ...result.fontes.map((f) =>
        f.url ? `- Proc. ${f.numero} (${f.url})` : `- Proc. ${f.numero}`
      )
    );
  }
  return lines.join("\n");
}

function EditorialMarkdown({ content }: { content: string }) {
  return (
    <div className="text-sm leading-relaxed text-[#F4F2EC]/90 space-y-3 break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h3 className="font-serif text-lg font-normal text-[#F4F2EC] pt-2 first:pt-0">
              {children}
            </h3>
          ),
          h2: ({ children }) => (
            <h4 className="text-sm font-semibold text-[#F4F2EC] pt-2 first:pt-0">
              {children}
            </h4>
          ),
          h3: ({ children }) => (
            <h5 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D99B26] pt-2 first:pt-0">
              {children}
            </h5>
          ),
          h4: ({ children }) => (
            <h6 className="text-xs font-semibold text-[#F4F2EC] pt-1.5">
              {children}
            </h6>
          ),
          p: ({ children }) => (
            <p className="leading-relaxed text-[#F4F2EC]/90">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#F4F2EC]">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[#F4F2EC]/95">{children}</em>
          ),
          ul: ({ children }) => (
            <ul className="space-y-1.5 pl-4 list-disc marker:text-[#D99B26]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="space-y-1.5 pl-5 list-decimal marker:text-[#9CA3AF]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed text-[#F4F2EC]/90">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#D99B26]/60 pl-3.5 py-0.5 text-[#9CA3AF] space-y-1.5">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="border-white/[0.06] my-3" />,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D99B26] underline underline-offset-2 hover:text-[#e5ad3c] transition-colors"
            >
              {children}
            </a>
          ),
          code: ({ className, children }) => {
            const isBlock = Boolean(className?.includes("language-"));
            if (isBlock) {
              return (
                <code className="block font-mono text-xs text-[#F4F2EC]/95">
                  {children}
                </code>
              );
            }
            return (
              <code className="font-mono text-[12px] px-1.5 py-0.5 rounded bg-[#0D1117] border border-white/[0.08] text-[#F4F2EC]">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="aura-scrollbar overflow-x-auto rounded-md border border-white/[0.08] bg-[#0D1117] p-3 font-mono text-xs leading-relaxed">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="aura-scrollbar overflow-x-auto rounded-md border border-white/[0.08] my-2">
              <table className="w-full border-collapse text-left text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#12171E] border-b border-white/[0.08] text-[#F4F2EC]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-white/[0.06]">{children}</tbody>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 font-semibold text-[11px] uppercase tracking-[0.06em] text-[#9CA3AF] whitespace-nowrap">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 text-[#F4F2EC]/90 align-top">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function App() {
  const incrementSessionQueries = useAuraLexStore(
    (s) => s.incrementSessionQueries
  );

  const userProfile = useSyncExternalStore(
    subscribeUserProfile,
    getUserProfileSnapshot,
    getServerUserProfileSnapshot
  );

  // Modals & toast
  const [reportingMessageId, setReportingMessageId] = useState<string | null>(
    null
  );
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Local feedback state for demo preview messages
  const [demoFeedback, setDemoFeedback] = useState<
    Record<
      string,
      { feedback?: "useful" | "reported"; reportDetail?: MessageReportDetail }
    >
  >({});

  // Live Modal API state
  const [health, setHealth] = useState<HealthState>({ status: "initializing" });
  const [relatores, setRelatores] = useState<Relator[]>([]);
  const [turmaOverride, setTurmaOverride] = useState<string | null>(null);
  const [relatorKeyOverride, setRelatorKeyOverride] = useState<string | null>(
    null
  );
  const [modoRapido, setModoRapido] = useState(false);

  const selectedTurma = turmaOverride ?? userProfile.turmaPadrao;
  const selectedRelatorKey = relatorKeyOverride ?? userProfile.relatorPadraoKey;

  // Workspace state
  const sessions = useSyncExternalStore(
    subscribeSessions,
    getSessionsSnapshot,
    getServerSessionsSnapshot
  );
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window.location.search);
    return params.get("sessao");
  });
  const [isPreviewingDemo, setIsPreviewingDemo] = useState(false);

  // Composer & loading state
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [copiedProcessKey, setCopiedProcessKey] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const demoSession = useMemo(() => buildDemoSession(), []);

  // Carrega saúde da base e lista real de relatores
  useEffect(() => {
    let cancelled = false;

    verificarSaude()
      .then((res) => {
        if (cancelled) return;
        if (res && res.ok) {
          setHealth({
            status: "connected",
            decisoes:
              typeof res.decisoes === "number" ? res.decisoes : undefined,
            relatores:
              typeof res.relatores === "number" ? res.relatores : undefined,
            modelo: typeof res.modelo === "string" ? res.modelo : undefined,
          });
        } else {
          setHealth({ status: "initializing" });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHealth({ status: "initializing" });
        }
      });

    buscarRelatores()
      .then((list) => {
        if (!cancelled && Array.isArray(list)) {
          setRelatores(list);
        }
      })
      .catch(() => {
        // Mantém opções padrão silenciosamente
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setFeedbackToast(null);
    }, 2800);
  };

  // Turmas únicas extraídas de GET /relatores
  const turmas = useMemo(() => {
    const unique = Array.from(
      new Set(
        relatores
          .map((r) => r.turma?.trim())
          .filter((t): t is string => Boolean(t))
      )
    );
    return unique.sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [relatores]);

  // Relatores filtrados pela turma selecionada (ordenados por casos desc)
  const filteredRelatores = useMemo(() => {
    const list = selectedTurma
      ? relatores.filter((r) => r.turma === selectedTurma)
      : relatores;
    return [...list].sort((a, b) => b.casos - a.casos);
  }, [relatores, selectedTurma]);

  const selectedRelator = useMemo(() => {
    if (!selectedRelatorKey) return null;
    return (
      filteredRelatores.find(
        (r) => `${r.relator}|||${r.turma}` === selectedRelatorKey
      ) ?? null
    );
  }, [filteredRelatores, selectedRelatorKey]);

  const indexedPeriod = useMemo(() => {
    if (selectedRelator) {
      if (!selectedRelator.primeira_data || !selectedRelator.ultima_data) {
        return undefined;
      }
      return `${formatDatePtBr(selectedRelator.primeira_data)} a ${formatDatePtBr(
        selectedRelator.ultima_data
      )}`;
    }
    if (selectedTurma) {
      return computePeriodoLabel(filteredRelatores);
    }
    return undefined;
  }, [selectedRelator, selectedTurma, filteredRelatores]);

  const currentContext: JurimetricContext = useMemo(
    () => ({
      turma: selectedRelator?.turma ?? selectedTurma,
      relator: selectedRelator?.relator ?? "",
      periodo: indexedPeriod,
    }),
    [selectedRelator, selectedTurma, indexedPeriod]
  );

  const activeSession = useMemo(() => {
    if (isPreviewingDemo) return demoSession;
    if (!activeSessionId) return null;
    return sessions.find((s) => s.id === activeSessionId) ?? null;
  }, [isPreviewingDemo, demoSession, activeSessionId, sessions]);

  const activeMessages = activeSession?.messages ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, isLoading, loadingStepIndex]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxHeight = 200;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [inputValue]);

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handleNewConsultation = () => {
    clearPendingTimers();
    setIsLoading(false);
    setLoadingStepIndex(0);
    setIsPreviewingDemo(false);
    setActiveSessionId(null);
    textareaRef.current?.focus();
  };

  const handleSelectSession = (session: ConsultationSession) => {
    clearPendingTimers();
    setIsLoading(false);
    setIsPreviewingDemo(false);
    setActiveSessionId(session.id);
    setTurmaOverride(session.context.turma || "");
    setRelatorKeyOverride(
      session.context.relator && session.context.turma
        ? `${session.context.relator}|||${session.context.turma}`
        : ""
    );
  };

  const handleDeleteSession = (id: string) => {
    updateSavedSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  const handleToggleDemo = () => {
    clearPendingTimers();
    setIsLoading(false);
    if (isPreviewingDemo) {
      setIsPreviewingDemo(false);
    } else {
      setActiveSessionId(null);
      setIsPreviewingDemo(true);
    }
  };

  const executeApiRequest = async (
    targetSessionId: string,
    originalPrompt: string,
    queryContext: JurimetricContext,
    rapido: boolean,
    relatorForQuery: Relator | null,
    turmaForQuery: string
  ) => {
    const perguntaComContexto = relatorForQuery
      ? `(Considerando o relator ${relatorForQuery.relator} - ${relatorForQuery.turma}) ${originalPrompt}`
      : turmaForQuery
      ? `(Considerando a ${turmaForQuery}) ${originalPrompt}`
      : originalPrompt;

    clearPendingTimers();
    setIsLoading(true);
    setLoadingStepIndex(0);

    const t1 = window.setTimeout(() => setLoadingStepIndex(1), 1500);
    const t2 = window.setTimeout(() => setLoadingStepIndex(2), 4000);
    timersRef.current = [t1, t2];

    try {
      const result = await enviarPergunta(perguntaComContexto, rapido);
      clearPendingTimers();

      const assistantMessage: WorkspaceMessage = {
        id: createId("assistant"),
        role: "assistant",
        content: originalPrompt,
        context: queryContext,
        rapido,
        createdAt: new Date().toISOString(),
        result,
      };

      updateSavedSessions((prev) =>
        prev.map((session) =>
          session.id === targetSessionId
            ? {
                ...session,
                updatedAt: assistantMessage.createdAt,
                messages: [...session.messages, assistantMessage],
              }
            : session
        )
      );

      incrementSessionQueries();
      setHealth((prev) =>
        prev.status === "connected" ? prev : { status: "connected" }
      );
    } catch (err) {
      clearPendingTimers();
      const friendlyMessage =
        err instanceof ApiError
          ? err.message
          : "Não foi possível concluir a consulta agora. A base pode estar inicializando — tente novamente em instantes.";

      const errorMessage: WorkspaceMessage = {
        id: createId("error"),
        role: "assistant",
        content: originalPrompt,
        context: queryContext,
        rapido,
        createdAt: new Date().toISOString(),
        error: {
          message: friendlyMessage,
          retryPrompt: originalPrompt,
          retryRapido: rapido,
        },
      };

      updateSavedSessions((prev) =>
        prev.map((session) =>
          session.id === targetSessionId
            ? {
                ...session,
                updatedAt: errorMessage.createdAt,
                messages: [...session.messages, errorMessage],
              }
            : session
        )
      );
    } finally {
      setIsLoading(false);
      setLoadingStepIndex(0);
    }
  };

  const submitQuery = (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || isLoading) return;

    const queryContext: JurimetricContext = {
      ...DEFAULT_CONTEXT,
      ...currentContext,
    };

    setIsPreviewingDemo(false);
    setInputValue("");

    const now = new Date().toISOString();
    const userMessage: WorkspaceMessage = {
      id: createId("user"),
      role: "user",
      content: trimmed,
      context: queryContext,
      createdAt: now,
    };

    let targetSessionId = activeSessionId;

    if (!targetSessionId) {
      const newSession: ConsultationSession = {
        id: createId("session"),
        title: deriveSessionTitle(trimmed),
        context: queryContext,
        messages: [userMessage],
        updatedAt: now,
      };
      targetSessionId = newSession.id;
      setActiveSessionId(newSession.id);
      updateSavedSessions((prev) => [newSession, ...prev]);
    } else {
      updateSavedSessions((prev) =>
        prev.map((session) =>
          session.id === targetSessionId
            ? {
                ...session,
                context: queryContext,
                updatedAt: now,
                messages: [...session.messages, userMessage],
              }
            : session
        )
      );
    }

    void executeApiRequest(
      targetSessionId,
      trimmed,
      queryContext,
      modoRapido,
      selectedRelator,
      selectedTurma
    );
  };

  const handleRetryMessage = (errorMsg: WorkspaceMessage) => {
    if (!errorMsg.error || !activeSessionId || isLoading) return;
    const { retryPrompt, retryRapido } = errorMsg.error;

    updateSavedSessions((prev) =>
      prev.map((session) =>
        session.id === activeSessionId
          ? {
              ...session,
              messages: session.messages.filter((m) => m.id !== errorMsg.id),
            }
          : session
      )
    );

    void executeApiRequest(
      activeSessionId,
      retryPrompt,
      errorMsg.context,
      retryRapido,
      selectedRelator,
      selectedTurma
    );
  };

  const handleCopyAnalysis = async (message: WorkspaceMessage) => {
    const text = formatResultForCopy(message);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(message.id);
      window.setTimeout(() => {
        setCopiedMessageId((prev) => (prev === message.id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyProcessNumber = async (key: string, numero: string) => {
    try {
      await navigator.clipboard.writeText(numero);
      setCopiedProcessKey(key);
      window.setTimeout(() => {
        setCopiedProcessKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleToggleUseful = (message: WorkspaceMessage) => {
    if (isPreviewingDemo) {
      setDemoFeedback((prev) => {
        const current = prev[message.id]?.feedback;
        const nextFeedback = current === "useful" ? undefined : "useful";
        if (nextFeedback === "useful") {
          showToast("Feedback registrado. Obrigado por avaliar esta análise.");
        }
        return {
          ...prev,
          [message.id]: {
            ...prev[message.id],
            feedback: nextFeedback,
          },
        };
      });
      return;
    }

    const willMarkUseful = message.feedback !== "useful";
    updateSavedSessions((prev) =>
      prev.map((session) =>
        session.id === activeSessionId
          ? {
              ...session,
              messages: session.messages.map((msg) =>
                msg.id === message.id
                  ? {
                      ...msg,
                      feedback: willMarkUseful ? "useful" : undefined,
                    }
                  : msg
              ),
            }
          : session
      )
    );
    if (willMarkUseful) {
      showToast("Feedback registrado. Obrigado por avaliar esta análise.");
    }
  };

  const handleSubmitReport = (payload: { reason: string; details: string }) => {
    if (!reportingMessageId) return;
    const reportDetail: MessageReportDetail = {
      reason: payload.reason,
      details: payload.details || undefined,
      reportedAt: new Date().toISOString(),
    };

    if (isPreviewingDemo) {
      setDemoFeedback((prev) => ({
        ...prev,
        [reportingMessageId]: {
          feedback: "reported",
          reportDetail,
        },
      }));
    } else {
      updateSavedSessions((prev) =>
        prev.map((session) =>
          session.id === activeSessionId
            ? {
                ...session,
                messages: session.messages.map((msg) =>
                  msg.id === reportingMessageId
                    ? {
                        ...msg,
                        feedback: "reported",
                        reportDetail,
                      }
                    : msg
                ),
              }
            : session
        )
      );
    }

    setReportingMessageId(null);
    showToast("Imprecisão reportada. Obrigado por ajudar a calibrar a base.");
  };

  return (
    <AuraLexShell
      externalHealth={health}
      activeSessionId={isPreviewingDemo ? null : activeSessionId}
      onSelectSession={handleSelectSession}
      onDeleteSession={handleDeleteSession}
      onNewConsultation={handleNewConsultation}
    >
      {/* 1. Barra de Contexto Jurimétrico */}
      <div className="shrink-0 bg-[#0D1117] px-4 sm:px-6 pt-2 pb-3">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <ContextSelect
              label="Turma Recursal"
              value={selectedTurma}
              options={[
                { value: "", label: ALL_TURMAS_LABEL },
                ...turmas.map((turma) => ({
                  value: turma,
                  label: formatTitleCasePtBr(turma),
                })),
              ]}
              onChange={(nextTurma) => {
                setTurmaOverride(nextTurma);
                if (
                  selectedRelator &&
                  nextTurma &&
                  selectedRelator.turma !== nextTurma
                ) {
                  setRelatorKeyOverride("");
                }
              }}
            />

            <ContextSelect
              label="Relator"
              value={selectedRelatorKey}
              options={[
                { value: "", label: ALL_RELATORES_LABEL },
                ...filteredRelatores.map((r) => ({
                  value: `${r.relator}|||${r.turma}`,
                  label: `${formatTitleCasePtBr(r.relator)} (${r.casos} ${
                    r.casos === 1 ? "caso" : "casos"
                  })`,
                })),
              ]}
              onChange={(nextKey) => {
                setRelatorKeyOverride(nextKey);
              }}
            />

            {indexedPeriod && (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#161C24]/70 text-xs text-[#9CA3AF]">
                <Calendar
                  className="w-3.5 h-3.5 text-[#D99B26] shrink-0"
                  strokeWidth={1.5}
                />
                <span>Período:</span>
                <span className="font-mono text-[#F4F2EC]/90">
                  {indexedPeriod}
                </span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleDemo}
            className={`text-xs px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
              isPreviewingDemo
                ? "border-[#D99B26]/60 text-[#D99B26] bg-[#D99B26]/10"
                : "border-white/[0.06] bg-[#161C24]/70 text-[#9CA3AF] hover:text-[#F4F2EC] hover:border-white/20"
            }`}
          >
            {isPreviewingDemo ? "Sair do exemplo" : "Ver exemplo"}
          </button>
        </div>
      </div>

      {/* 2. Área Central de Conteúdo */}
      <div className="aura-scrollbar flex-1 overflow-y-auto px-4 sm:px-6">
        <div className="max-w-3xl mx-auto py-6 sm:py-10">
          {activeMessages.length === 0 && !isLoading ? (
            /* Estado Vazio */
            <div className="pt-8 sm:pt-14 space-y-8">
              <div className="space-y-3 max-w-2xl">
                <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] leading-[1.15] text-[#F4F2EC]">
                  Qual caso você quer analisar hoje?
                </h1>
                <p className="text-sm sm:text-[15px] text-[#9CA3AF] leading-relaxed">
                  Selecione uma turma recursal ou relator acima ou escolha um
                  exemplo abaixo para consultar o padrão decisório com processos
                  reais.
                </p>
              </div>

              {/* 3 Cards Clicáveis de Exemplo */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {EXAMPLE_PROMPTS.map((example) => (
                  <button
                    key={example.id}
                    type="button"
                    onClick={() => submitQuery(example.text)}
                    className="text-left rounded-lg bg-[#161C24] border border-white/[0.06] hover:border-[#D99B26]/50 hover:bg-[#19202A] p-4 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
                  >
                    <p className="text-[13px] leading-relaxed text-[#F4F2EC]/95">
                      &ldquo;{example.text}&rdquo;
                    </p>
                    <span className="text-[11px] font-medium text-[#9CA3AF]">
                      Consultar padrão decisório →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Estado de Conversa Ativa */
            <div className="space-y-7 pb-4">
              {activeMessages.map((message) => {
                if (message.role === "user") {
                  return (
                    <div key={message.id} className="flex justify-end pr-2">
                      <div className="relative max-w-[85%] sm:max-w-[78%] rounded-lg rounded-tr-[2px] bg-[#1C232E] border border-white/[0.08] px-4 py-3 text-sm leading-relaxed text-[#F4F2EC]">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 10 10"
                          className="w-2.5 h-2.5 absolute -right-[9px] -top-[1px] pointer-events-none"
                        >
                          <path d="M0 0 L10 0 L0 10 Z" fill="#1C232E" />
                          <path
                            d="M0 0.5 L9.5 0.5 L0 10"
                            fill="none"
                            stroke="rgba(255,255,255,0.08)"
                            strokeWidth="1"
                          />
                        </svg>
                        {message.content}
                      </div>
                    </div>
                  );
                }

                if (message.error) {
                  return (
                    <div key={message.id} className="relative pl-2">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 10 10"
                        className="w-2.5 h-2.5 absolute left-0 top-0 pointer-events-none"
                      >
                        <path d="M10 0 L0 0 L10 10 Z" fill="#161C24" />
                        <path
                          d="M10 0.5 L0.5 0.5 L10 10"
                          fill="none"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="1"
                        />
                      </svg>
                      <div
                        role="status"
                        className="rounded-lg rounded-tl-[2px] bg-[#161C24] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-2.5 text-sm text-[#9CA3AF]">
                          <Info
                            className="w-4 h-4 text-[#D99B26] shrink-0 mt-0.5"
                            strokeWidth={1.5}
                          />
                          <p className="leading-relaxed text-[#F4F2EC]/90">
                            {message.error.message}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRetryMessage(message)}
                          disabled={isLoading}
                          className="shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#D99B26]/60 bg-[#D99B26]/10 text-xs font-semibold text-[#D99B26] hover:bg-[#D99B26]/20 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw
                            className="w-3.5 h-3.5"
                            strokeWidth={1.5}
                          />
                          <span>Tentar novamente</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                const result = message.result;
                const effectiveFeedback = isPreviewingDemo
                  ? demoFeedback[message.id]?.feedback
                  : message.feedback;

                return (
                  <div key={message.id} className="relative pl-2">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 10 10"
                      className="w-2.5 h-2.5 absolute left-0 top-0 pointer-events-none"
                    >
                      <path d="M10 0 L0 0 L10 10 Z" fill="#161C24" />
                      <path
                        d="M10 0.5 L0.5 0.5 L10 10"
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="1"
                      />
                    </svg>

                    <article className="rounded-lg rounded-tl-[2px] bg-[#161C24] border border-white/[0.08] overflow-hidden">
                      {result?.aviso && (
                        <div className="px-5 py-2.5 bg-[#12171E] flex items-center gap-2 text-xs text-[#9CA3AF]">
                          <Info
                            className="w-3.5 h-3.5 text-[#D99B26] shrink-0"
                            strokeWidth={1.5}
                          />
                          <span>{result.aviso}</span>
                        </div>
                      )}

                      <div className="p-5 space-y-4">
                        {/* Cabeçalho do Card com botão Copiar no canto superior direito */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#D99B26]">
                              ANÁLISE JURIMÉTRICA
                              {typeof result?.metadados.decisoesAnalisadas ===
                                "number" && (
                                <>
                                  {" "}
                                  •{" "}
                                  <span className="font-mono">
                                    {result.metadados.decisoesAnalisadas}
                                  </span>{" "}
                                  DECISÕES PÚBLICAS
                                </>
                              )}
                            </p>

                            {typeof result?.metadados.tempoSegundos ===
                              "number" && (
                              <span className="font-mono text-[11px] text-[#9CA3AF]">
                                {result.metadados.tempoSegundos.toFixed(1)}s
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyAnalysis(message)}
                            aria-label="Copiar análise"
                            className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-[#9CA3AF] hover:text-[#F4F2EC] hover:bg-white/[0.05] transition-colors cursor-pointer"
                          >
                            {copiedMessageId === message.id ? (
                              <>
                                <Check
                                  className="w-3.5 h-3.5 text-[#D99B26]"
                                  strokeWidth={1.5}
                                />
                                <span className="text-[#F4F2EC]">Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.5}
                                />
                                <span>Copiar</span>
                              </>
                            )}
                          </button>
                        </div>

                        {result?.markdown && (
                          <EditorialMarkdown content={result.markdown} />
                        )}

                        {!result?.markdown &&
                          result?.camposLegiveis &&
                          result.camposLegiveis.length > 0 && (
                            <div className="space-y-4">
                              {result.camposLegiveis.map((campo) => (
                                <div key={campo.titulo} className="space-y-1.5">
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                                    {campo.titulo}
                                  </p>
                                  <EditorialMarkdown content={campo.valor} />
                                </div>
                              ))}
                            </div>
                          )}
                      </div>

                      {result && result.fontes.length > 0 && (
                        <div className="px-5 py-4 space-y-2.5 bg-[#131922]">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9CA3AF]">
                            Processos citados
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {result.fontes.map((fonte) => {
                              const chipKey = `${message.id}-${fonte.numero}`;
                              const isCopied = copiedProcessKey === chipKey;
                              return (
                                <div
                                  key={fonte.numero}
                                  className="inline-flex items-center rounded-md border border-white/[0.08] bg-[#0D1117] font-mono text-[11px] text-[#F4F2EC]/90 overflow-hidden"
                                >
                                  {fonte.url ? (
                                    <a
                                      href={fonte.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 hover:text-[#D99B26] transition-colors"
                                    >
                                      <span>Proc. {fonte.numero}</span>
                                      <ExternalLink
                                        className="w-3 h-3 shrink-0"
                                        strokeWidth={1.5}
                                      />
                                    </a>
                                  ) : (
                                    <span className="px-2.5 py-1">
                                      Proc. {fonte.numero}
                                    </span>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyProcessNumber(
                                        chipKey,
                                        fonte.numero
                                      )
                                    }
                                    aria-label={`Copiar número do processo ${fonte.numero}`}
                                    title="Copiar número do processo"
                                    className="px-2 py-1 border-l border-white/[0.08] text-[#9CA3AF] hover:text-[#D99B26] hover:bg-white/[0.03] transition-colors cursor-pointer"
                                  >
                                    {isCopied ? (
                                      <Check
                                        className="w-3 h-3 text-[#D99B26]"
                                        strokeWidth={1.5}
                                      />
                                    ) : (
                                      <Copy
                                        className="w-3 h-3"
                                        strokeWidth={1.5}
                                      />
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Rodapé: Útil + Reportar à esquerda | Relator + Turma à direita */}
                      <div className="px-5 py-3 bg-[#12171E] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleUseful(message)}
                            aria-pressed={effectiveFeedback === "useful"}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                              effectiveFeedback === "useful"
                                ? "text-[#D99B26] bg-[#D99B26]/10 font-medium"
                                : "text-[#9CA3AF] hover:text-[#F4F2EC] hover:bg-white/[0.05]"
                            }`}
                          >
                            <ThumbsUp
                              className="w-3.5 h-3.5"
                              strokeWidth={1.5}
                            />
                            <span>Útil</span>
                            {effectiveFeedback === "useful" && (
                              <Check className="w-3 h-3" strokeWidth={1.5} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setReportingMessageId(message.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                              effectiveFeedback === "reported"
                                ? "text-[#D99B26] bg-[#D99B26]/10 font-medium"
                                : "text-[#9CA3AF] hover:text-[#F4F2EC] hover:bg-white/[0.05]"
                            }`}
                          >
                            <Flag className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>
                              {effectiveFeedback === "reported"
                                ? "Imprecisão reportada"
                                : "Reportar imprecisão"}
                            </span>
                          </button>
                        </div>

                        <span className="text-[11px] text-[#9CA3AF] truncate max-w-[260px] sm:max-w-[340px]">
                          {formatContextSummary(message.context)}
                        </span>
                      </div>
                    </article>
                  </div>
                );
              })}

              {/* Estado de Carregamento Progressivo */}
              {isLoading && (
                <div className="relative pl-2">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 10 10"
                    className="w-2.5 h-2.5 absolute left-0 top-0 pointer-events-none"
                  >
                    <path d="M10 0 L0 0 L10 10 Z" fill="#161C24" />
                    <path
                      d="M10 0.5 L0.5 0.5 L10 10"
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="1"
                    />
                  </svg>
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg rounded-tl-[2px] bg-[#161C24] border border-white/[0.08] p-5 space-y-3"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9CA3AF]">
                      PROCESSANDO CONSULTA JURIMÉTRICA
                    </p>
                    <ol className="space-y-2.5">
                      {LOADING_STEPS.map((step, index) => {
                        const isCompleted = index < loadingStepIndex;
                        const isCurrent = index === loadingStepIndex;
                        return (
                          <li
                            key={step}
                            className={`flex items-center gap-2.5 text-xs transition-colors ${
                              isCurrent
                                ? "text-[#F4F2EC] font-medium"
                                : isCompleted
                                ? "text-[#9CA3AF]"
                                : "text-[#9CA3AF]/45"
                            }`}
                          >
                            {isCompleted ? (
                              <Check
                                className="w-3.5 h-3.5 text-[#D99B26] shrink-0"
                                strokeWidth={1.5}
                              />
                            ) : isCurrent ? (
                              <Loader2
                                className="w-3.5 h-3.5 text-[#D99B26] animate-spin shrink-0"
                                strokeWidth={1.5}
                              />
                            ) : (
                              <span
                                className="w-3.5 h-3.5 inline-flex items-center justify-center shrink-0"
                                aria-hidden="true"
                              >
                                <span className="h-1 w-1 rounded-full bg-white/20" />
                              </span>
                            )}
                            <span>{step}</span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* 3. Composer / Campo de Envio */}
      <div className="shrink-0 bg-[#0D1117] px-4 sm:px-6 pt-2 pb-4">
        <div className="max-w-3xl mx-auto space-y-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(inputValue);
            }}
            className="flex items-end gap-2 rounded-lg bg-[#161C24] border border-white/[0.08] focus-within:border-[#D99B26]/70 px-3.5 py-2.5 transition-colors"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submitQuery(inputValue);
                }
              }}
              disabled={isLoading}
              placeholder="Descreva a situação jurídica ou faça uma pergunta sobre as Turmas Recursais..."
              aria-label="Descreva a situação jurídica ou faça uma pergunta sobre as Turmas Recursais"
              className="aura-scrollbar flex-1 resize-none bg-transparent text-sm text-[#F4F2EC] placeholder:text-[#9CA3AF]/80 focus:outline-none leading-[22px] py-1 max-h-[200px] overflow-y-auto"
            />

            <button
              type="button"
              role="switch"
              aria-checked={modoRapido}
              onClick={() => setModoRapido((prev) => !prev)}
              title="Prioriza velocidade na síntese jurimétrica"
              className={`shrink-0 h-8 inline-flex items-center gap-1.5 px-2.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                modoRapido
                  ? "border-[#D99B26]/60 bg-[#D99B26]/10 text-[#D99B26]"
                  : "border-white/[0.08] bg-[#0D1117] text-[#9CA3AF] hover:text-[#F4F2EC] hover:border-white/20"
              }`}
            >
              <Zap className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Modo rápido</span>
            </button>

            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label="Enviar consulta"
              className="shrink-0 h-8 w-8 inline-flex items-center justify-center rounded-md bg-[#D99B26] hover:bg-[#c78c1e] disabled:opacity-40 disabled:hover:bg-[#D99B26] text-[#0D1117] transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowUp className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </form>

          <p className="text-center text-xs text-[#9CA3AF]/85">
            Evite inserir CPF, nomes reais ou informações de processos em
            segredo de justiça.
          </p>
        </div>
      </div>

      {/* Toast discreto de feedback */}
      {feedbackToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#161C24] px-4 py-2.5 text-xs text-[#F4F2EC]"
        >
          <Check
            className="w-3.5 h-3.5 text-[#D99B26] shrink-0"
            strokeWidth={1.5}
          />
          <span>{feedbackToast}</span>
        </div>
      )}

      {/* Modal de reporte de imprecisão */}
      <ReportInaccuracyModal
        open={Boolean(reportingMessageId)}
        onClose={() => setReportingMessageId(null)}
        onSubmit={handleSubmitReport}
      />
    </AuraLexShell>
  );
}

interface ContextSelectOption {
  value: string;
  label: string;
}

interface ContextSelectProps {
  label: string;
  value: string;
  options: ContextSelectOption[];
  onChange: (value: string) => void;
}

function ContextSelect({
  label,
  value,
  options,
  onChange,
}: ContextSelectProps) {
  return (
    <label className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-lg border border-white/[0.08] bg-[#161C24] hover:bg-[#1B222C] hover:border-white/[0.16] transition-colors text-[13px] max-w-full cursor-pointer">
      <span className="text-xs text-[#9CA3AF] select-none shrink-0">
        {label}:
      </span>
      <div className="relative inline-flex items-center min-w-0">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="appearance-none bg-transparent pr-5 py-0.5 text-[13px] font-medium text-[#F4F2EC] focus:outline-none cursor-pointer max-w-[260px] sm:max-w-[300px] truncate"
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-[#161C24] text-[#F4F2EC]"
            >
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-3.5 h-3.5 text-[#9CA3AF] pointer-events-none absolute right-0"
          strokeWidth={1.5}
        />
      </div>
    </label>
  );
}
