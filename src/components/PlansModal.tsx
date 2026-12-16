"use client";

import { Check, Sparkles, X, Zap } from "lucide-react";
import { PLAN_LIMITS, useAuraLexStore } from "@/src/store/store";
import type { PlanTierId } from "@/src/types/legal";

interface PlansModalProps {
  open: boolean;
  onClose: () => void;
}

const PLANS: Array<{
  id: PlanTierId;
  name: string;
  price: string;
  badge?: string;
  audience: string;
  features: string[];
}> = [
  {
    id: "pilot",
    name: "Piloto / Freemium",
    price: "R$ 0/mês",
    audience: "Validação imediata para autônomos e parceiros OAB / ESA / UFS",
    features: [
      "25 consultas jurimétricas/mês",
      "Grafo de decisão auditável (SIM / NÃO)",
      "Links diretos para legislação e súmulas",
      "Canal de calibração assistida por nó",
    ],
  },
  {
    id: "individual",
    name: "Plano Individual",
    price: "~R$ 99/mês",
    badge: "Mais popular",
    audience: "Advogados autônomos em processos públicos sem sigilo",
    features: [
      "250 consultas jurimétricas/mês",
      "Análise de padrão decisório por Juiz e Vara",
      "Exportação visual e histórico completo de teses",
      "Suporte prioritário por canal consultivo",
    ],
  },
  {
    id: "office",
    name: "Plano Escritório",
    price: "~R$ 299/mês",
    audience: "Pequenos e médios escritórios e departamentos jurídicos",
    features: [
      "1.000 consultas jurimétricas/mês",
      "Carteiras compartilhadas e calibração dedicada",
      "Onboarding consultivo B2B para a equipe",
      "Recarga sob demanda com tarifa reduzida",
    ],
  },
];

export function PlansModal({ open, onClose }: PlansModalProps) {
  const planId = useAuraLexStore((s) => s.planId);
  const sessionQueries = useAuraLexStore((s) => s.sessionQueries);
  const extraCredits = useAuraLexStore((s) => s.extraCredits);
  const setPlanId = useAuraLexStore((s) => s.setPlanId);
  const addExtraCredits = useAuraLexStore((s) => s.addExtraCredits);

  if (!open) return null;

  const totalQuota = PLAN_LIMITS[planId] + extraCredits;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plans-modal-title"
    >
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3
                id="plans-modal-title"
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                Planos &amp; Franquia de Consultas — Aura Lex
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Uso na sessão: <strong className="text-slate-800 dark:text-slate-200">{sessionQueries}</strong>{" "}
                de <strong className="text-slate-800 dark:text-slate-200">{totalQuota}</strong> consultas disponíveis ({extraCredits > 0 ? `+${extraCredits} extras` : "franquia base"})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de planos"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLANS.map((plan) => {
              const isCurrent = plan.id === planId;
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                    isCurrent
                      ? "border-amber-500 bg-amber-500/5 dark:bg-amber-500/10 ring-1 ring-amber-500/30"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {plan.name}
                      </h4>
                      {plan.badge && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                      {plan.price}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {plan.audience}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPlanId(plan.id)}
                    className={`mt-5 w-full py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      isCurrent
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40"
                        : "bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 hover:opacity-90"
                    }`}
                  >
                    {isCurrent ? "Plano Ativo (Simulação)" : "Selecionar Plano"}
                  </button>
                </div>
              );
            })}
          </div>

          {/* On-demand Recharge Packs */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Pacotes Extras de Recarga Sob Demanda
                </h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Precisa de volume extra em picos de prazos? Adicione créditos sem alterar sua assinatura.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => addExtraCredits(50)}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
              >
                +50 consultas (R$ 29)
              </button>
              <button
                type="button"
                onClick={() => addExtraCredits(200)}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors cursor-pointer"
              >
                +200 consultas (R$ 89)
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
            Ambiente Piloto: a seleção de plano e recarga opera em modo demonstrativo local no navegador, sem cobrança real nesta etapa.
          </p>
        </div>
      </div>
    </div>
  );
}
