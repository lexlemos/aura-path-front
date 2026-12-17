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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto font-ui"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lgpd-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-lg border border-white/[0.08] bg-[#0D1117] text-[#F4F2EC] overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck
              className="w-4 h-4 text-[#D99B26] shrink-0"
              strokeWidth={1.5}
            />
            <div>
              <h3
                id="lgpd-modal-title"
                className="font-serif text-lg font-normal text-[#F4F2EC]"
              >
                Termos de Uso, Segurança e LGPD
              </h3>
              <p className="text-[11px] text-[#9CA3AF]">
                Diretrizes de consulta em dados públicos e privacidade no Aura Lex
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de Termos e LGPD"
            className="p-1.5 rounded-md border border-white/[0.08] text-[#9CA3AF] hover:text-[#F4F2EC] hover:border-white/20 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs text-[#9CA3AF] leading-relaxed">
          <div className="p-4 rounded-lg bg-[#161C24] border border-white/[0.08] space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[#F4F2EC]">
              <Lock className="w-4 h-4 text-[#D99B26]" strokeWidth={1.5} />
              <span>1. Escopo exclusivo de processos públicos</span>
            </div>
            <p>
              O Aura Lex analisa exclusivamente{" "}
              <strong className="text-[#F4F2EC] font-medium">
                processos públicos sem sigilo judicial
              </strong>{" "}
              (art. 189 do CPC), consultados via API DataJud/CNJ e portais
              oficiais dos tribunais. Não insira CPF, nomes reais de partes ou
              informações de processos em segredo de justiça.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#161C24] border border-white/[0.08] space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[#F4F2EC]">
              <FileCheck2
                className="w-4 h-4 text-[#D99B26]"
                strokeWidth={1.5}
              />
              <span>2. Conferência direta nas fontes oficiais</span>
            </div>
            <p>
              Cada síntese jurimétrica apresenta o padrão decisório observado na
              Vara, os argumentos recorrentes e os links diretos para os
              processos públicos de origem. O conteúdo possui caráter de apoio à
              pesquisa e não substitui a revisão técnica do advogado nos autos.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#161C24] border border-white/[0.08] space-y-1.5">
            <p className="font-semibold text-[#F4F2EC]">
              3. Tratamento de dados e privacidade (LGPD — Lei nº 13.709/2018)
            </p>
            <p>
              O histórico de consultas e preferências de franquia são mantidos
              de forma privada para uso do advogado. Consultas devem descrever
              apenas a tese fática e o contexto da Vara, sem dados pessoais
              sensíveis.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/[0.08] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md text-xs font-semibold bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] transition-colors cursor-pointer"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
