"use client";

import Link from "next/link";
import {
  Activity,
  Moon,
  RefreshCw,
  Scale,
  Sparkles,
  Sun,
  WifiOff,
} from "lucide-react";
import { PLAN_LIMITS, useAuraLexStore } from "@/src/store/store";
import type { PlanTierId } from "@/src/types/legal";

const PLAN_LABELS: Record<PlanTierId, string> = {
  pilot: "Plano Piloto",
  individual: "Plano Individual",
  office: "Plano Escritório",
};

interface HeaderProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenPlans: () => void;
}

export function Header({ theme, onToggleTheme, onOpenPlans }: HeaderProps) {
  const apiStatus = useAuraLexStore((s) => s.apiStatus);
  const apiMessage = useAuraLexStore((s) => s.apiMessage);
  const cases = useAuraLexStore((s) => s.cases);
  const activeCaseId = useAuraLexStore((s) => s.activeCaseId);
  const planId = useAuraLexStore((s) => s.planId);
  const sessionQueries = useAuraLexStore((s) => s.sessionQueries);
  const extraCredits = useAuraLexStore((s) => s.extraCredits);
  const checkHealth = useAuraLexStore((s) => s.checkHealth);
  const fetchCases = useAuraLexStore((s) => s.fetchCases);

  const activeCase = cases.find((c) => c.id === activeCaseId) ?? null;
  const totalNodes = activeCase?.nodes.length ?? 0;
  const decisionCount =
    activeCase?.nodes.filter((n) => n.type === "decision").length ?? 0;
  const resultCount =
    activeCase?.nodes.filter((n) => n.type === "result").length ?? 0;

  const totalQuota = PLAN_LIMITS[planId] + extraCredits;
  const usagePct = Math.min(100, Math.round((sessionQueries / totalQuota) * 100));

  const handleRetryConnection = async () => {
    await checkHealth();
    await fetchCases();
  };

  return (
    <header className="h-16 shrink-0 border-b border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4 z-20">
      {/* Brand + Active Case Metrics */}
      <div className="flex items-center gap-4 min-w-0">
        <Link
          href="/"
          title="Voltar para a página inicial do Aura Lex"
          className="flex items-center gap-2.5 shrink-0 hover:opacity-90 transition-opacity"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500/20 via-amber-500/10 to-indigo-500/20 border border-amber-500/40 flex items-center justify-center shadow-sm">
            <Scale className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-slate-100">
                Aura Lex
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                LegalTech
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight hidden sm:block">
              Inteligência Jurimétrica &amp; Decisões Auditáveis
            </p>
          </div>
        </Link>

        {activeCase && (
          <div className="hidden xl:flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800 min-w-0">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[300px]">
                {activeCase.title}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {totalNodes} {totalNodes === 1 ? "nó" : "nós"} • {decisionCount}{" "}
                {decisionCount === 1 ? "tese de decisão" : "teses de decisão"} •{" "}
                {resultCount} {resultCount === 1 ? "desfecho" : "desfechos"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Right controls: Quota Pill, Theme Toggle, API Status */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* BMC PLG Query Quota Pill */}
        <button
          type="button"
          onClick={onOpenPlans}
          title="Ver planos de assinatura e recarga de consultas"
          className="group flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/90 hover:border-amber-500/50 dark:hover:border-amber-400/50 transition-colors text-left"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {PLAN_LABELS[planId]}
            </span>
            <span className="text-slate-400 dark:text-slate-500">•</span>
            <span className="text-slate-600 dark:text-slate-300 tabular-nums">
              {sessionQueries}{" "}
              {sessionQueries === 1 ? "consulta" : "consultas"} na sessão
            </span>
          </div>
          <div className="hidden md:block w-14 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${Math.max(usagePct, sessionQueries > 0 ? 8 : 0)}%` }}
            />
          </div>
        </button>

        {/* Theme Switcher */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
          }
          title={theme === "dark" ? "Tema claro" : "Tema escuro"}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* API Status Badge */}
        {apiStatus === "online" ? (
          <div
            title={apiMessage || "API rodando com sucesso"}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="hidden sm:inline">API Online</span>
          </div>
        ) : apiStatus === "checking" ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium bg-slate-500/10 text-slate-600 dark:text-slate-300 border border-slate-500/30">
            <Activity className="w-3.5 h-3.5 animate-spin" />
            <span className="hidden sm:inline">Verificando...</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleRetryConnection}
            title={apiMessage || "API Offline — clique para reconectar"}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 transition-colors"
          >
            <WifiOff className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">API Offline</span>
            <RefreshCw className="w-3 h-3 opacity-80" />
          </button>
        )}
      </div>
    </header>
  );
}
