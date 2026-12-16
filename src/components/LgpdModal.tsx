"use client";

import { FileCheck2, Lock, ShieldCheck, X } from "lucide-react";

interface LgpdModalProps {
  open: boolean;
  onClose: () => void;
}

export function LgpdModal({ open, onClose }: LgpdModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lgpd-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3
                id="lgpd-modal-title"
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                Termos de Uso, Conformidade LGPD &amp; Escopo Público
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Diretrizes de governança e auditabilidade jurídica do Aura Lex
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal LGPD"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
              <Lock className="w-4 h-4" />
              <span>1. Escopo Exclusivo de Processos Públicos (Sem Sigilo)</span>
            </div>
            <p>
              O Aura Lex opera exclusivamente sobre{" "}
              <strong>processos públicos sem segredo de justiça</strong> (Art.
              189 do CPC). É expressamente vedada a inserção de peças, dados
              sensíveis ou informações protegidas por sigilo judicial ou
              profissional que identifiquem partes sob segredo.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
              <FileCheck2 className="w-4 h-4 text-indigo-500" />
              <span>2. Auditabilidade Jurídica (&ldquo;Zero Caixa Preta&rdquo;)</span>
            </div>
            <p>
              Cada nó de decisão gerado pela inteligência artificial expõe sua
              cadeia lógica (<span className="font-semibold text-emerald-600 dark:text-emerald-400">SIM</span> /{" "}
              <span className="font-semibold text-rose-600 dark:text-rose-400">NÃO</span>) e
              as fontes oficiais vinculadas (legislação, súmulas, jurisprudência
              e doutrina). As análises possuem caráter assistivo de inteligência
              jurimétrica e não substituem a revisão técnica do advogado
              responsável nos autos oficiais.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <p className="font-bold text-slate-800 dark:text-slate-100">
              3. Tratamento de Dados e Privacidade (LGPD — Lei nº 13.709/2018)
            </p>
            <p>
              Neste ambiente piloto, preferências de visualização do grafo,
              avaliações de calibração (👍/👎) e métricas simuladas de franquia
              são armazenadas localmente no navegador (<code>localStorage</code>).
              Os títulos de casos e consultas analíticas são processados pela
              API jurídica para construção do grafo de decisão auditável.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
          >
            Entendi e Concordo
          </button>
        </div>
      </div>
    </div>
  );
}
