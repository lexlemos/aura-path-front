"use client";

import { useState } from "react";
import {
  FolderOpen,
  GitFork,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useAuraLexStore } from "@/src/store/store";
import type { CaseItem } from "@/src/types/legal";

interface CaseSidebarProps {
  onOpenNewCase: () => void;
  onOpenLgpd: () => void;
}

export function CaseSidebar({ onOpenNewCase, onOpenLgpd }: CaseSidebarProps) {
  const cases = useAuraLexStore((s) => s.cases);
  const activeCaseId = useAuraLexStore((s) => s.activeCaseId);
  const searchQuery = useAuraLexStore((s) => s.searchQuery);
  const isLoadingCases = useAuraLexStore((s) => s.isLoadingCases);
  const deletingCaseId = useAuraLexStore((s) => s.deletingCaseId);

  const setSearchQuery = useAuraLexStore((s) => s.setSearchQuery);
  const selectCase = useAuraLexStore((s) => s.selectCase);
  const deleteCase = useAuraLexStore((s) => s.deleteCase);

  const [pendingDelete, setPendingDelete] = useState<CaseItem | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredCases = normalizedQuery
    ? cases.filter((c) => c.title.toLowerCase().includes(normalizedQuery))
    : cases;

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const ok = await deleteCase(pendingDelete.id);
    if (ok) {
      setPendingDelete(null);
    }
  };

  return (
    <>
      <aside className="w-full lg:w-[290px] xl:w-[308px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800/80 bg-slate-50/90 dark:bg-slate-950/80 flex flex-col min-h-0 max-h-[260px] lg:max-h-none">
        {/* Top Action + Search */}
        <div className="p-3.5 space-y-3 border-b border-slate-200 dark:border-slate-800/70">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Carteira de Casos Públicos
            </h2>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
              {cases.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenNewCase}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm shadow-sm shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Novo Caso</span>
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar caso por título..."
              aria-label="Buscar casos por título"
              className="w-full pl-8 pr-8 py-2 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Case List */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
          {isLoadingCases ? (
            <div className="space-y-2 p-1">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-slate-200/70 dark:bg-slate-800/50 animate-pulse"
                />
              ))}
            </div>
          ) : filteredCases.length === 0 ? (
            <div className="py-8 px-3 text-center space-y-2">
              <FolderOpen className="w-7 h-7 mx-auto text-slate-400 dark:text-slate-600" />
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {searchQuery
                  ? "Nenhum caso corresponde à busca."
                  : "Nenhum caso cadastrado ainda."}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {searchQuery
                  ? "Tente outro termo ou limpe o filtro."
                  : "Clique em + Novo Caso para iniciar sua análise."}
              </p>
            </div>
          ) : (
            filteredCases.map((item) => {
              const isActive = item.id === activeCaseId;
              const outcomesCount = item.nodes.filter(
                (n) => n.type === "result"
              ).length;
              const isDeleting = deletingCaseId === item.id;

              return (
                <div
                  key={item.id}
                  className={`group relative rounded-xl border transition-all ${
                    isActive
                      ? "bg-white dark:bg-slate-900 border-amber-500/60 dark:border-amber-500/50 shadow-sm ring-1 ring-amber-500/20"
                      : "bg-transparent border-transparent hover:bg-white/80 dark:hover:bg-slate-900/60 hover:border-slate-200 dark:hover:border-slate-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectCase(item.id)}
                    className="w-full text-left p-3 pr-9 cursor-pointer"
                  >
                    <p
                      className={`text-xs font-semibold leading-snug line-clamp-2 ${
                        isActive
                          ? "text-slate-900 dark:text-amber-200"
                          : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {item.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                        {item.nodes.length}{" "}
                        {item.nodes.length === 1 ? "nó" : "nós"}
                      </span>
                      <span>•</span>
                      <span>
                        {outcomesCount}{" "}
                        {outcomesCount === 1 ? "desfecho" : "desfechos"}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDelete(item);
                    }}
                    disabled={isDeleting}
                    title="Excluir caso"
                    aria-label={`Excluir caso ${item.title}`}
                    className="absolute right-2 top-2.5 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 opacity-70 lg:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                  >
                    {isDeleting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Compliance & LGPD Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 bg-slate-100/80 dark:bg-slate-900/50 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Processos Públicos • Sem Sigilo Judicial</span>
          </div>
          <button
            type="button"
            onClick={onOpenLgpd}
            className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Termos de Uso &amp; Privacidade (LGPD)
          </button>
        </div>
      </aside>

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-case-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="space-y-1.5">
              <h3
                id="delete-case-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                Excluir caso da carteira?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                O caso{" "}
                <span className="font-semibold text-slate-900 dark:text-white">
                  &ldquo;{pendingDelete.title}&rdquo;
                </span>{" "}
                e todo o seu grafo de decisão no Neo4j serão removidos
                permanentemente. Esta ação não pode ser desfeita.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={deletingCaseId !== null}
                className="px-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deletingCaseId !== null}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors disabled:opacity-60 cursor-pointer"
              >
                {deletingCaseId ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Excluindo...</span>
                  </>
                ) : (
                  <span>Confirmar Exclusão</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
