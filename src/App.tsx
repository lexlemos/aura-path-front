"use client";

import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw, X } from "lucide-react";
import { AnalyzeChat } from "@/src/components/AnalyzeChat";
import { CaseSidebar } from "@/src/components/CaseSidebar";
import { DecisionGraph } from "@/src/components/DecisionGraph";
import { Header } from "@/src/components/Header";
import { LgpdModal } from "@/src/components/LgpdModal";
import { NewCaseModal } from "@/src/components/NewCaseModal";
import { NodeInspector } from "@/src/components/NodeInspector";
import { PlansModal } from "@/src/components/PlansModal";
import { useAuraLexStore } from "@/src/store/store";

export default function App() {
  const error = useAuraLexStore((s) => s.error);
  const theme = useAuraLexStore((s) => s.theme);
  const toggleTheme = useAuraLexStore((s) => s.toggleTheme);
  const clearError = useAuraLexStore((s) => s.clearError);
  const hydrateLocalState = useAuraLexStore((s) => s.hydrateLocalState);
  const checkHealth = useAuraLexStore((s) => s.checkHealth);
  const fetchCases = useAuraLexStore((s) => s.fetchCases);

  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [lgpdOpen, setLgpdOpen] = useState(false);

  useEffect(() => {
    hydrateLocalState();
    void checkHealth();
    void fetchCases();
  }, [hydrateLocalState, checkHealth, fetchCases]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const handleRetry = async () => {
    clearError();
    await checkHealth();
    await fetchCases();
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenPlans={() => setPlansOpen(true)}
      />

      {/* Error Alert Banner */}
      {error && (
        <div
          role="alert"
          className="shrink-0 px-4 py-2.5 bg-rose-500/15 border-b border-rose-500/30 text-rose-800 dark:text-rose-200 flex items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="font-medium truncate">{error}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Tentar novamente</span>
            </button>
            <button
              type="button"
              onClick={clearError}
              aria-label="Fechar alerta de erro"
              className="p-1 rounded-lg hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main 3-Column LegalTech Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <CaseSidebar
          onOpenNewCase={() => setNewCaseOpen(true)}
          onOpenLgpd={() => setLgpdOpen(true)}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <DecisionGraph
            onOpenNewCase={() => setNewCaseOpen(true)}
            theme={theme}
          />
        </main>

        <section
          aria-label="Inspetor de Auditabilidade e Chat Jurídico"
          className="w-full lg:w-[400px] xl:w-[440px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800/80 flex flex-col min-h-0 max-h-[55vh] lg:max-h-none"
        >
          <NodeInspector />
          <AnalyzeChat />
        </section>
      </div>

      {/* Modals */}
      <NewCaseModal
        open={newCaseOpen}
        onClose={() => setNewCaseOpen(false)}
      />
      <PlansModal open={plansOpen} onClose={() => setPlansOpen(false)} />
      <LgpdModal open={lgpdOpen} onClose={() => setLgpdOpen(false)} />
    </div>
  );
}
