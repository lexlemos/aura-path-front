"use client";

import { useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CornerDownLeft,
  Info,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { useAuraLexStore } from "@/src/store/store";
import { findRootNodeId } from "@/src/utils/graphLayout";

const QUICK_SUGGESTIONS = [
  "Analisar padrão decisório da Vara sobre dano moral e nexo causal",
  "Houve subordinação jurídica e habitualidade na relação?",
  "Não houve pagamento do preparo, recurso deserto e improcedente",
  "Recurso intempestivo protocolado após o prazo legal",
];

export function AnalyzeChat() {
  const cases = useAuraLexStore((s) => s.cases);
  const activeCaseId = useAuraLexStore((s) => s.activeCaseId);
  const selectedNodeId = useAuraLexStore((s) => s.selectedNodeId);
  const isAnalyzing = useAuraLexStore((s) => s.isAnalyzing);
  const chatHistoryByCase = useAuraLexStore((s) => s.chatHistoryByCase);

  const analyzePrompt = useAuraLexStore((s) => s.analyzePrompt);
  const focusNode = useAuraLexStore((s) => s.focusNode);

  const [prompt, setPrompt] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? null,
    [cases, activeCaseId]
  );

  const rootId = useMemo(() => findRootNodeId(activeCase), [activeCase]);
  const parentNodeId = selectedNodeId ?? rootId;
  const parentNode = useMemo(
    () => activeCase?.nodes.find((n) => n.id === parentNodeId) ?? null,
    [activeCase, parentNodeId]
  );

  const sessionHistory = activeCase
    ? chatHistoryByCase[activeCase.id] ?? []
    : [];

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || !activeCase || isAnalyzing) return;

    setPrompt("");
    const result = await analyzePrompt(trimmed);
    if (!result) {
      // Restore prompt if request failed so the user doesn't lose what they typed
      setPrompt(trimmed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const handleChipClick = (suggestion: string) => {
    setPrompt(suggestion);
    textareaRef.current?.focus();
  };

  if (!activeCase) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Crie ou selecione um caso público na carteira à esquerda para iniciar
        consultas jurimétricas com a IA.
      </div>
    );
  }

  const isAtRoot = parentNode?.id === rootId;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/60 dark:bg-slate-950/70">
      {/* Context Banner */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/90 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 text-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="text-slate-500 dark:text-slate-400 shrink-0">
            Consultando IA a partir de:
          </span>
          <span
            className="font-semibold text-slate-900 dark:text-amber-300 truncate"
            title={parentNode?.title}
          >
            {parentNode?.title ?? "Nó Inicial"}
          </span>
        </div>

        {rootId && !isAtRoot && (
          <button
            type="button"
            onClick={() => focusNode(rootId)}
            className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Voltar à raiz</span>
          </button>
        )}
      </div>

      {/* Session History + Quick Suggestions */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sessionHistory.length === 0 ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Descreva um argumento, tese ou fato processual público abaixo. A IA
              criará um novo nó conectado a{" "}
              <strong className="text-slate-700 dark:text-slate-200">
                {parentNode?.title}
              </strong>{" "}
              com fontes rastreáveis.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessionHistory.map((entry) => {
              const isNo = entry.edge.label === "NÃO";
              const sourceCount = entry.node.references?.length ?? 0;

              return (
                <div key={entry.id} className="space-y-1.5">
                  {/* User prompt bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[90%] rounded-2xl rounded-tr-sm px-3.5 py-2 bg-indigo-600 text-white text-xs leading-relaxed shadow-sm">
                      <p className="text-[10px] text-indigo-200 mb-0.5">
                        A partir de: {entry.parentNodeTitle}
                      </p>
                      <p>{entry.prompt}</p>
                    </div>
                  </div>

                  {/* AI Node Summary Card */}
                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={() => focusNode(entry.node.id)}
                      className="w-full max-w-[95%] text-left rounded-2xl rounded-tl-sm p-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-500/50 transition-all shadow-sm space-y-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isNo
                              ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30"
                              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                          }`}
                        >
                          Ramo {entry.edge.label}
                        </span>
                        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                          {entry.node.type === "decision"
                            ? "Questão / Tese"
                            : "Desfecho"}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {entry.node.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                        {entry.node.description}
                      </p>

                      <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-amber-500" />
                          {sourceCount}{" "}
                          {sourceCount === 1 ? "fonte" : "fontes"}
                        </span>
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                          Centralizar no grafo →
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Loading indicator during AI analysis */}
        {isAnalyzing && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center gap-3 text-xs text-amber-800 dark:text-amber-200">
            <Loader2 className="w-4 h-4 animate-spin text-amber-500 shrink-0" />
            <div>
              <p className="font-semibold">
                Analisando tese jurídica e fundamentação...
              </p>
              <p className="text-[11px] opacity-80">
                Consultando pipeline de IA e estruturando ramo auditável no
                Neo4j.
              </p>
            </div>
          </div>
        )}

        {/* Quick Jurimetric Chips */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Sugestões rápidas de jurimetria &amp; teses
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SUGGESTIONS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isAnalyzing}
                onClick={() => handleChipClick(chip)}
                className="text-left px-2.5 py-1.5 rounded-xl text-[11px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-amber-500/50 hover:text-amber-700 dark:hover:text-amber-300 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Input Area */}
      <form
        onSubmit={handleSubmit}
        className="p-3.5 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 space-y-2"
      >
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isAnalyzing}
            placeholder="Ex.: Houve comprovação do dano moral e nexo causal perante a Vara?"
            aria-label="Prompt de análise jurídica"
            className="w-full resize-none rounded-xl pl-3.5 pr-12 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isAnalyzing || !prompt.trim()}
            title="Enviar análise (Enter)"
            aria-label="Enviar consulta jurídica"
            className="absolute right-2 bottom-2 p-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 disabled:hover:bg-amber-500 transition-colors cursor-pointer"
          >
            {isAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Practical SIM/NÃO hint + Public process reminder */}
        <div className="space-y-1 text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
          <p className="flex items-start gap-1.5">
            <Info className="w-3 h-3 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              Use termos como <strong>não / improcedente / deserto / intempestivo / ausência</strong> para criar um ramo{" "}
              <strong className="text-rose-600 dark:text-rose-400">NÃO</strong>;
              afirmações e perguntas abertas criam ramo{" "}
              <strong className="text-emerald-600 dark:text-emerald-400">SIM</strong>.
            </span>
          </p>
          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 dark:text-slate-500">
            <span>
              Insira apenas informações de processos públicos (sem sigilo judicial).
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 shrink-0">
              <CornerDownLeft className="w-2.5 h-2.5" />
              Enter envia
            </span>
          </div>
        </div>
      </form>
    </div>
  );
}
