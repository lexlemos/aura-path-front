"use client";

import { useState } from "react";
import { Loader2, Scale, ShieldAlert, X } from "lucide-react";
import { useAuraLexStore } from "@/src/store/store";

const LEGAL_AREAS = [
  "Trabalhista",
  "Cível",
  "Consumidor",
  "Saúde",
  "Previdenciário",
] as const;

interface NewCaseModalProps {
  open: boolean;
  onClose: () => void;
}

export function NewCaseModal({ open, onClose }: NewCaseModalProps) {
  const createCase = useAuraLexStore((s) => s.createCase);
  const isCreatingCase = useAuraLexStore((s) => s.isCreatingCase);

  const [baseTitle, setBaseTitle] = useState("");
  const [selectedArea, setSelectedArea] = useState<string>("");
  const [courtContext, setCourtContext] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!open) return null;

  const composeTitle = (): string => {
    const parts: string[] = [];
    const trimmedTitle = baseTitle.trim();
    const trimmedCourt = courtContext.trim();

    if (trimmedTitle) {
      parts.push(trimmedTitle);
    } else if (selectedArea) {
      parts.push(`Caso ${selectedArea}`);
    }

    if (selectedArea && trimmedTitle && !trimmedTitle.toLowerCase().includes(selectedArea.toLowerCase())) {
      parts.push(selectedArea);
    }

    if (trimmedCourt) {
      parts.push(trimmedCourt);
    }

    return parts.join(" - ");
  };

  const composedPreview = composeTitle();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = composeTitle();
    if (finalTitle.length < 3) {
      setValidationError(
        "Informe um título descritivo para identificar o caso público."
      );
      return;
    }

    setValidationError(null);
    const created = await createCase(finalTitle);
    if (created) {
      setBaseTitle("");
      setSelectedArea("");
      setCourtContext("");
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-case-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3
                id="new-case-modal-title"
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                Novo Caso Jurídico
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Cria um grafo auditável pronto para consulta jurimétrica
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Mandatory Public Process / LGPD Warning */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p className="text-xs leading-relaxed font-medium">
              Utilize apenas dados de processos públicos (sem sigilo judicial).
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="case-title-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Título do Caso *
            </label>
            <input
              id="case-title-input"
              type="text"
              value={baseTitle}
              onChange={(e) => setBaseTitle(e.target.value)}
              placeholder='Ex.: "Ação de Indenização - 1ª Vara Cível TJSE"'
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            />
          </div>

          {/* Optional Area Shortcuts */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Área do Direito{" "}
              <span className="font-normal text-slate-400">(atalho opcional)</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LEGAL_AREAS.map((area) => {
                const active = selectedArea === area;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setSelectedArea(active ? "" : area)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-indigo-500/15 border-indigo-500/50 text-indigo-700 dark:text-indigo-300"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Vara / Tribunal */}
          <div className="space-y-1.5">
            <label
              htmlFor="court-context-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Vara / Tribunal{" "}
              <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="court-context-input"
              type="text"
              value={courtContext}
              onChange={(e) => setCourtContext(e.target.value)}
              placeholder="Ex.: 1ª Vara Cível TJSE ou 3ª Vara do Trabalho"
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            />
          </div>

          {composedPreview && (
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="text-slate-400 dark:text-slate-500">
                Título enviado à API:{" "}
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {composedPreview}
              </span>
            </div>
          )}

          {validationError && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              {validationError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isCreatingCase}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isCreatingCase}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isCreatingCase ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Criando no Neo4j...</span>
                </>
              ) : (
                <span>Criar Caso Auditável</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
