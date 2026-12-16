"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  ExternalLink,
  Gavel,
  GitBranch,
  Scale,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { getFeedbackKey, useAuraLexStore } from "@/src/store/store";
import type {
  CalibrationRating,
  NodeFeedback,
  ReferenceType,
} from "@/src/types/legal";
import {
  findRootNodeId,
  getDecisionPath,
  isNegativeOutcomeNode,
} from "@/src/utils/graphLayout";

const REFERENCE_META: Record<
  ReferenceType,
  {
    label: string;
    icon: typeof Scale;
    badgeClass: string;
  }
> = {
  law: {
    label: "Legislação",
    icon: Scale,
    badgeClass:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  },
  jurisprudence: {
    label: "Jurisprudência",
    icon: Gavel,
    badgeClass:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  doctrine: {
    label: "Doutrina",
    icon: BookOpen,
    badgeClass:
      "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
  },
};

interface FeedbackBarProps {
  caseId: string;
  nodeId: string;
  currentFeedback?: NodeFeedback;
  totalFeedbackCount: number;
  onSubmitFeedback: (
    caseId: string,
    nodeId: string,
    rating: CalibrationRating,
    comment?: string
  ) => void;
}

function FeedbackBar({
  caseId,
  nodeId,
  currentFeedback,
  totalFeedbackCount,
  onSubmitFeedback,
}: FeedbackBarProps) {
  const [draftRating, setDraftRating] = useState<CalibrationRating | null>(
    currentFeedback?.rating ?? null
  );
  const [comment, setComment] = useState(currentFeedback?.comment ?? "");
  const [showCommentBox, setShowCommentBox] = useState(false);

  const handleSelectRating = (rating: CalibrationRating) => {
    setDraftRating(rating);
    onSubmitFeedback(caseId, nodeId, rating, comment);
    if (rating === "down") {
      setShowCommentBox(true);
    }
  };

  const handleSaveComment = (e: React.FormEvent) => {
    e.preventDefault();
    const ratingToSave = draftRating ?? "down";
    onSubmitFeedback(caseId, nodeId, ratingToSave, comment);
    setShowCommentBox(false);
  };

  return (
    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
          Esta análise jurídica foi útil e aderente?
        </span>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
          {totalFeedbackCount}{" "}
          {totalFeedbackCount === 1
            ? "calibração registrada"
            : "calibrações registradas"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleSelectRating("up")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
            currentFeedback?.rating === "up"
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-700 dark:text-emerald-300"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40"
          }`}
        >
          <ThumbsUp className="w-3 h-3" />
          <span>Aderente</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectRating("down")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
            currentFeedback?.rating === "down"
              ? "bg-rose-500/20 border-rose-500/50 text-rose-700 dark:text-rose-300"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-rose-500/40"
          }`}
        >
          <ThumbsDown className="w-3 h-3" />
          <span>Imprecisa (reportar)</span>
        </button>

        {currentFeedback && !showCommentBox && (
          <button
            type="button"
            onClick={() => setShowCommentBox(true)}
            className="text-[10px] text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 underline underline-offset-2 ml-auto cursor-pointer"
          >
            {currentFeedback.comment ? "Editar observação" : "+ Observação"}
          </button>
        )}
      </div>

      {currentFeedback && (
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>Obrigado! Feedback registrado para calibração.</span>
        </p>
      )}

      {showCommentBox && (
        <form onSubmit={handleSaveComment} className="flex gap-1.5 pt-1">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Observação curta para calibração (opcional)..."
            className="flex-1 px-2.5 py-1.5 rounded-lg text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
          >
            Salvar
          </button>
        </form>
      )}
    </div>
  );
}

export function NodeInspector() {
  const cases = useAuraLexStore((s) => s.cases);
  const activeCaseId = useAuraLexStore((s) => s.activeCaseId);
  const selectedNodeId = useAuraLexStore((s) => s.selectedNodeId);
  const feedbackByNodeKey = useAuraLexStore((s) => s.feedbackByNodeKey);

  const focusNode = useAuraLexStore((s) => s.focusNode);
  const submitFeedback = useAuraLexStore((s) => s.submitFeedback);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? null,
    [cases, activeCaseId]
  );

  const rootId = useMemo(() => findRootNodeId(activeCase), [activeCase]);

  const effectiveNodeId = selectedNodeId ?? rootId;
  const selectedNode = useMemo(
    () => activeCase?.nodes.find((n) => n.id === effectiveNodeId) ?? null,
    [activeCase, effectiveNodeId]
  );

  const breadcrumb = useMemo(
    () => getDecisionPath(activeCase, effectiveNodeId),
    [activeCase, effectiveNodeId]
  );

  const incomingEdgeLabel =
    breadcrumb.length > 0
      ? breadcrumb[breadcrumb.length - 1]?.viaEdgeLabel
      : undefined;

  const totalFeedbackCount = Object.keys(feedbackByNodeKey).length;
  const currentFeedback =
    activeCase && selectedNode
      ? feedbackByNodeKey[getFeedbackKey(activeCase.id, selectedNode.id)]
      : undefined;

  if (!activeCase || !selectedNode) {
    return (
      <div className="p-5 border-b border-slate-200 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
        Selecione um caso e clique em um nó do grafo para auditar sua
        fundamentação jurídica.
      </div>
    );
  }

  const isRoot = selectedNode.id === rootId;
  const isDecision = selectedNode.type === "decision";
  const isNegative = isNegativeOutcomeNode(selectedNode, incomingEdgeLabel);
  const isAiGenerated = selectedNode.id.startsWith("node-ai-");

  return (
    <div className="border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/70 flex flex-col max-h-[52%] overflow-y-auto">
      <div className="p-4 space-y-3.5">
        {/* Decision Path Breadcrumb */}
        {breadcrumb.length > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Trilha Decisória
            </span>
            <div className="flex flex-wrap items-center gap-1 text-[11px]">
              {breadcrumb.map((step, index) => {
                const isLast = index === breadcrumb.length - 1;
                return (
                  <div
                    key={step.node.id}
                    className="inline-flex items-center gap-1"
                  >
                    {step.viaEdgeLabel && (
                      <>
                        <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            step.viaEdgeLabel === "NÃO"
                              ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {step.viaEdgeLabel}
                        </span>
                        <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => focusNode(step.node.id)}
                      className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer truncate max-w-[145px] ${
                        isLast
                          ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold border border-amber-500/30"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                      title={step.node.title}
                    >
                      {step.node.title}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Node Header + Full Description */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isDecision ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                <GitBranch className="w-3 h-3" />
                Questão / Tese
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                  isNegative
                    ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                }`}
              >
                <Gavel className="w-3 h-3" />
                Desfecho
              </span>
            )}

            {isRoot && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                Raiz do Caso
              </span>
            )}

            {isAiGenerated && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                Gerado por IA
              </span>
            )}
          </div>

          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {selectedNode.title}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {selectedNode.description}
          </p>
        </div>

        {/* Official Sources & Traceability (Anti-Hallucination) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Fontes Oficiais &amp; Rastreabilidade
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
              {selectedNode.references.length}{" "}
              {selectedNode.references.length === 1 ? "fonte" : "fontes"}
            </span>
          </div>

          {selectedNode.references.length === 0 ? (
            <div className="p-2.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              Nenhuma referência formal vinculada a este nó.
            </div>
          ) : (
            <div className="space-y-1.5">
              {selectedNode.references.map((ref) => {
                const meta = REFERENCE_META[ref.type] ?? REFERENCE_META.law;
                const RefIcon = meta.icon;
                const hasUrl = Boolean(ref.url && ref.url.trim().length > 0);

                return (
                  <div
                    key={ref.id}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 flex items-start justify-between gap-2.5"
                  >
                    <div className="space-y-1 min-w-0">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${meta.badgeClass}`}
                      >
                        <RefIcon className="w-3 h-3" />
                        {meta.label}
                      </span>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug break-words">
                        {ref.title}
                      </p>
                    </div>

                    {hasUrl ? (
                      <a
                        href={ref.url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors"
                      >
                        <span>Abrir fonte oficial</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="shrink-0 px-2 py-1 rounded-md text-[10px] font-medium bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        Referência identificada
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Continuous Calibration Feedback Bar (BMC Onboarding Consultivo B2B) */}
        <FeedbackBar
          key={`${activeCase.id}::${selectedNode.id}`}
          caseId={activeCase.id}
          nodeId={selectedNode.id}
          currentFeedback={currentFeedback}
          totalFeedbackCount={totalFeedbackCount}
          onSubmitFeedback={submitFeedback}
        />
      </div>
    </div>
  );
}
