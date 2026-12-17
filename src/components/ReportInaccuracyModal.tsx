"use client";

import { useState } from "react";
import { Flag, X } from "lucide-react";

const REPORT_REASONS = [
  "Número de processo CNJ incorreto ou inexistente",
  "Tendência ou valor médio divergente da Vara/Turma",
  "Relator ou turma recursal incorreta",
  "Informação incompleta ou desatualizada",
  "Outro motivo",
] as const;

interface ReportInaccuracyModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: { reason: string; details: string }) => void;
}

export function ReportInaccuracyModal({
  open,
  onClose,
  onSubmit,
}: ReportInaccuracyModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>(
    REPORT_REASONS[0]
  );
  const [details, setDetails] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      reason: selectedReason,
      details: details.trim(),
    });
    setDetails("");
    setSelectedReason(REPORT_REASONS[0]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto font-ui"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-lg border border-white/[0.08] bg-[#0D1117] text-[#F4F2EC] overflow-hidden my-auto">
        <div className="px-6 py-4 flex items-center justify-between gap-4 bg-[#12171E]">
          <div className="flex items-center gap-2.5">
            <Flag
              className="w-4 h-4 text-[#D99B26] shrink-0"
              strokeWidth={1.5}
            />
            <div>
              <h3
                id="report-modal-title"
                className="font-serif text-lg font-normal text-[#F4F2EC]"
              >
                Reportar imprecisão
              </h3>
              <p className="text-[11px] text-[#9CA3AF]">
                Seu relato ajuda a calibrar a precisão jurimétrica da base.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de reporte"
            className="p-1.5 rounded-md text-[#9CA3AF] hover:text-[#F4F2EC] hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-[#F4F2EC] mb-2">
              Qual foi o problema identificado?
            </legend>
            {REPORT_REASONS.map((reason) => {
              const checked = selectedReason === reason;
              return (
                <label
                  key={reason}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md border text-xs transition-colors cursor-pointer ${
                    checked
                      ? "border-[#D99B26]/60 bg-[#D99B26]/10 text-[#F4F2EC]"
                      : "border-white/[0.06] bg-[#161C24] text-[#9CA3AF] hover:text-[#F4F2EC] hover:border-white/15"
                  }`}
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={reason}
                    checked={checked}
                    onChange={() => setSelectedReason(reason)}
                    className="accent-[#D99B26]"
                  />
                  <span>{reason}</span>
                </label>
              );
            })}
          </fieldset>

          <div className="space-y-1.5">
            <label
              htmlFor="report-details"
              className="block text-xs font-medium text-[#F4F2EC]"
            >
              Detalhes adicionais{" "}
              <span className="text-[#9CA3AF] font-normal">(opcional)</span>
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Ex.: O processo citado pertence a outra turma ou o valor médio está desatualizado..."
              className="aura-scrollbar w-full resize-none rounded-md border border-white/[0.08] bg-[#161C24] px-3 py-2 text-xs text-[#F4F2EC] placeholder:text-[#9CA3AF]/70 focus:outline-none focus:border-[#D99B26]/60 leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-xs font-medium text-[#9CA3AF] hover:text-[#F4F2EC] hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-xs font-semibold bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] transition-colors cursor-pointer"
            >
              Enviar reporte
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
