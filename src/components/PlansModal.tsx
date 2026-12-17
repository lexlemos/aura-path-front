"use client";

import { Check, X } from "lucide-react";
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
  period: string;
  badge?: string;
  subtitle: string;
  features: string[];
  cta: string;
}> = [
  {
    id: "pilot",
    name: "Gratuito",
    price: "R$ 0",
    period: "/mês",
    subtitle: "Para conhecer a ferramenta e testar casos pontuais.",
    features: [
      "25 consultas jurimétricas/mês",
      "Análise por Vara",
      "Links diretos para processos públicos",
    ],
    cta: "Selecionar Gratuito",
  },
  {
    id: "individual",
    name: "Individual",
    price: "R$ 59",
    period: "/mês",
    badge: "Mais usado",
    subtitle: "Para advogados autônomos.",
    features: [
      "250 consultas jurimétricas/mês",
      "Filtro por Juiz e Vara",
      "Histórico de consultas",
      "Recarga extra quando precisar",
    ],
    cta: "Assinar Individual",
  },
  {
    id: "office",
    name: "Escritório",
    price: "R$ 179",
    period: "/mês",
    subtitle: "Para equipes e contencioso.",
    features: [
      "1.000 consultas jurimétricas/mês",
      "Múltiplos acessos",
      "Prioridade em novas Varas",
      "Suporte direto",
    ],
    cta: "Contratar para escritório",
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
  const remaining = Math.max(0, totalQuota - sessionQueries);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto font-ui"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plans-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-lg border border-white/[0.08] bg-[#0D1117] text-[#F4F2EC] overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4">
          <div>
            <h3
              id="plans-modal-title"
              className="font-serif text-xl font-normal text-[#F4F2EC]"
            >
              Planos e franquia de consultas
            </h3>
            <p className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">
              <span className="font-mono text-[#F4F2EC]">{remaining}</span> de{" "}
              <span className="font-mono text-[#F4F2EC]">{totalQuota}</span>{" "}
              consultas disponíveis neste ciclo
              {extraCredits > 0 ? ` (+${extraCredits} extras)` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de planos"
            className="p-1.5 rounded-md border border-white/[0.08] text-[#9CA3AF] hover:text-[#F4F2EC] hover:border-white/20 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLANS.map((plan) => {
              const isCurrent = plan.id === planId;
              const isHighlighted = plan.id === "individual";
              return (
                <div
                  key={plan.id}
                  className={`rounded-lg border bg-[#161C24] p-5 flex flex-col justify-between ${
                    isHighlighted
                      ? "border-[#D99B26]"
                      : "border-white/[0.08]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#F4F2EC]">
                        {plan.name}
                      </h4>
                      {plan.badge && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#D99B26]/10 text-[#D99B26] border border-[#D99B26]/40">
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1 tabular-nums">
                      <span className="text-2xl font-semibold text-[#F4F2EC]">
                        {plan.price}
                      </span>
                      <span className="text-xs text-[#9CA3AF]">
                        {plan.period}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#9CA3AF] leading-relaxed">
                      {plan.subtitle}
                    </p>

                    <ul className="mt-4 pt-4 border-t border-white/[0.08] space-y-2.5">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-[#F4F2EC]/90"
                        >
                          <Check
                            className="w-3.5 h-3.5 text-[#D99B26] shrink-0 mt-0.5"
                            strokeWidth={1.5}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPlanId(plan.id)}
                    className={`mt-6 w-full py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      isCurrent
                        ? "border border-[#D99B26]/50 bg-[#D99B26]/10 text-[#D99B26]"
                        : isHighlighted
                        ? "bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117]"
                        : "border border-white/[0.14] text-[#F4F2EC] hover:border-white/30 hover:bg-white/[0.04]"
                    }`}
                  >
                    {isCurrent ? "Plano atual" : plan.cta}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-[#161C24] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#F4F2EC]">
                Recarga extra sob demanda
              </h4>
              <p className="text-xs text-[#9CA3AF]">
                Adicione consultas avulsas em períodos de maior volume de prazos sem alterar sua assinatura.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0 tabular-nums">
              <button
                type="button"
                onClick={() => addExtraCredits(50)}
                className="px-3.5 py-2 rounded-md text-xs font-medium border border-white/[0.14] bg-[#0D1117] text-[#F4F2EC] hover:border-[#D99B26]/60 hover:text-[#D99B26] transition-colors cursor-pointer"
              >
                +50 consultas extras (R$ 30)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
