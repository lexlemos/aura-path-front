"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Gavel,
  GitBranch,
  Scale,
} from "lucide-react";
import type { DecisionFlowNode } from "@/src/utils/graphLayout";

function DecisionNodeCardComponent({ data }: NodeProps<DecisionFlowNode>) {
  const { decisionNode, isRoot, isSelected, isNegativeResult, orientation } =
    data;
  const isDecision = decisionNode.type === "decision";
  const sourceCount = decisionNode.references?.length ?? 0;

  const targetPos = orientation === "TB" ? Position.Top : Position.Left;
  const sourcePos = orientation === "TB" ? Position.Bottom : Position.Right;

  let accentBorder =
    "border-indigo-300 dark:border-indigo-500/45 bg-white dark:bg-slate-900/95";
  let headerBg = "bg-indigo-50 dark:bg-indigo-500/15";
  let badgeStyle =
    "text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-500/20 border-indigo-200 dark:border-indigo-500/30";
  let Icon = isRoot ? Scale : GitBranch;
  let iconColor = "text-indigo-600 dark:text-indigo-400";

  if (!isDecision) {
    if (isNegativeResult) {
      accentBorder =
        "border-rose-300 dark:border-rose-500/50 bg-white dark:bg-slate-900/95";
      headerBg = "bg-rose-50 dark:bg-rose-500/15";
      badgeStyle =
        "text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-500/20 border-rose-200 dark:border-rose-500/30";
      Icon = AlertTriangle;
      iconColor = "text-rose-600 dark:text-rose-400";
    } else {
      accentBorder =
        "border-emerald-300 dark:border-emerald-500/50 bg-white dark:bg-slate-900/95";
      headerBg = "bg-emerald-50 dark:bg-emerald-500/15";
      badgeStyle =
        "text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-500/30";
      Icon = CheckCircle2;
      iconColor = "text-emerald-600 dark:text-emerald-400";
    }
  }

  return (
    <div
      className={`w-[288px] rounded-2xl border shadow-lg transition-all duration-200 overflow-hidden cursor-pointer ${accentBorder} ${
        isSelected
          ? "ring-2 ring-amber-400 dark:ring-amber-400 shadow-amber-500/20 scale-[1.01]"
          : "hover:shadow-xl hover:border-slate-400 dark:hover:border-slate-600"
      }`}
    >
      <Handle
        type="target"
        position={targetPos}
        className="!w-2.5 !h-2.5 !bg-slate-400 dark:!bg-slate-500 !border-2 !border-white dark:!border-slate-900"
      />

      {/* Card Header */}
      <div
        className={`px-3.5 py-2 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 ${headerBg}`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} />
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${badgeStyle}`}
          >
            {isDecision ? "QUESTÃO / TESE" : "DESFECHO"}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isRoot && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-200/90 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
              Raiz do Caso
            </span>
          )}
          {!isDecision && (
            <Gavel className={`w-3 h-3 ${iconColor} opacity-75`} />
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 space-y-2">
        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-1">
          {decisionNode.title}
        </h4>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 min-h-[32px]">
          {decisionNode.description}
        </p>

        {/* Footer badges */}
        <div className="pt-1 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <BookOpen className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            {sourceCount} {sourceCount === 1 ? "fonte" : "fontes"}
          </span>

          {isSelected && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 shadow-sm">
              Ramificar daqui
            </span>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={sourcePos}
        className="!w-2.5 !h-2.5 !bg-amber-500 !border-2 !border-white dark:!border-slate-900"
      />
    </div>
  );
}

export const DecisionNodeCard = memo(DecisionNodeCardComponent);
