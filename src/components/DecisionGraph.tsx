"use client";

import { useCallback, useEffect, useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowDownUp,
  ArrowLeftRight,
  GitFork,
  Loader2,
  Maximize2,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  getLayoutStorageKey,
  useAuraLexStore,
} from "@/src/store/store";
import {
  computeDagreLayout,
  type DecisionFlowEdge,
  type DecisionFlowNode,
} from "@/src/utils/graphLayout";
import { DecisionEdge } from "./DecisionEdge";
import { DecisionNodeCard } from "./DecisionNodeCard";

const nodeTypes = {
  decisionNodeCard: DecisionNodeCard,
};

const edgeTypes = {
  decisionEdge: DecisionEdge,
};

interface DecisionGraphProps {
  onOpenNewCase: () => void;
  theme: "dark" | "light";
}

function DecisionGraphInner({ onOpenNewCase, theme }: DecisionGraphProps) {
  const cases = useAuraLexStore((s) => s.cases);
  const activeCaseId = useAuraLexStore((s) => s.activeCaseId);
  const selectedNodeId = useAuraLexStore((s) => s.selectedNodeId);
  const orientation = useAuraLexStore((s) => s.orientation);
  const isLoadingCases = useAuraLexStore((s) => s.isLoadingCases);
  const savedPositionsByLayoutKey = useAuraLexStore(
    (s) => s.savedPositionsByLayoutKey
  );
  const focusNodeId = useAuraLexStore((s) => s.focusNodeId);
  const focusNodeNonce = useAuraLexStore((s) => s.focusNodeNonce);

  const selectNode = useAuraLexStore((s) => s.selectNode);
  const setOrientation = useAuraLexStore((s) => s.setOrientation);
  const saveNodePosition = useAuraLexStore((s) => s.saveNodePosition);
  const resetCaseLayout = useAuraLexStore((s) => s.resetCaseLayout);

  const { fitView } = useReactFlow();

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? null,
    [cases, activeCaseId]
  );

  const layoutKey = activeCase
    ? getLayoutStorageKey(activeCase.id, orientation)
    : "";
  const savedPositions = layoutKey
    ? savedPositionsByLayoutKey[layoutKey]
    : undefined;

  const computed = useMemo(() => {
    if (!activeCase) {
      return { nodes: [] as DecisionFlowNode[], edges: [] as DecisionFlowEdge[] };
    }
    return computeDagreLayout(
      activeCase,
      orientation,
      savedPositions,
      selectedNodeId
    );
  }, [activeCase, orientation, savedPositions, selectedNodeId]);

  const [nodes, setNodes, onNodesChange] = useNodesState<DecisionFlowNode>(
    computed.nodes
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<DecisionFlowEdge>(
    computed.edges
  );

  useEffect(() => {
    setNodes(computed.nodes);
    setEdges(computed.edges);
  }, [computed, setNodes, setEdges]);

  const activeCaseKey = activeCase?.id ?? null;

  useEffect(() => {
    if (!activeCaseKey) return;
    const timer = setTimeout(() => {
      fitView({ padding: 0.22, duration: 300, maxZoom: 1.05 });
    }, 60);
    return () => clearTimeout(timer);
  }, [activeCaseKey, orientation, fitView]);

  useEffect(() => {
    if (!focusNodeId || focusNodeNonce === 0) return;
    const timer = setTimeout(() => {
      fitView({
        nodes: [{ id: focusNodeId }],
        padding: 0.55,
        duration: 420,
        maxZoom: 1.05,
      });
    }, 90);
    return () => clearTimeout(timer);
  }, [focusNodeId, focusNodeNonce, fitView]);

  const handleNodeClick: NodeMouseHandler<DecisionFlowNode> = useCallback(
    (_, node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const handleNodeDragStop: NodeMouseHandler<DecisionFlowNode> = useCallback(
    (_, node) => {
      if (!activeCase) return;
      saveNodePosition(activeCase.id, node.id, {
        x: Math.round(node.position.x),
        y: Math.round(node.position.y),
      });
    },
    [activeCase, saveNodePosition]
  );

  const handleResetTree = useCallback(() => {
    if (!activeCase) return;
    resetCaseLayout(activeCase.id);
    setTimeout(() => {
      fitView({ padding: 0.22, duration: 350, maxZoom: 1.05 });
    }, 60);
  }, [activeCase, resetCaseLayout, fitView]);

  // Loading state
  if (isLoadingCases && cases.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-100/70 dark:bg-[#0b0f17] p-8 text-center">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Carregando grafos de decisão do Neo4j...
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Conectando à API jurídica Aura Lex
        </p>
      </div>
    );
  }

  // Empty State — 3-step onboarding (BMC PLG)
  if (!activeCase) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-100/70 dark:bg-[#0b0f17] p-6 overflow-y-auto">
        <div className="max-w-2xl w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-8 shadow-xl space-y-6">
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              Zero Caixa Preta • Processos Públicos
            </span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Bem-vindo ao Aura Lex
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              Analise teses jurídicas em segundos com árvore decisória
              transparente e fontes oficiais verificáveis.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-amber-500" />
                Crie um caso público
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Informe o título do processo sem sigilo judicial e a Vara ou
                área.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <MessageSquarePlus className="w-3.5 h-3.5 text-indigo-500" />
                Consulte a IA
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Pergunte em linguagem natural para ramificar cenários{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  SIM
                </strong>{" "}
                e{" "}
                <strong className="text-rose-600 dark:text-rose-400">
                  NÃO
                </strong>
                .
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <GitFork className="w-3.5 h-3.5 text-emerald-500" />
                Audite as fontes
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Inspecione leis, súmulas e precedentes vinculados a cada nó.
              </p>
            </div>
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={onOpenNewCase}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm shadow-md shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Criar Primeiro Caso Público</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-[380px] bg-slate-100/80 dark:bg-[#0b0f17]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onNodeDragStop={handleNodeDragStop}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.22, maxZoom: 1.05 }}
        minZoom={0.25}
        maxZoom={1.75}
        colorMode={theme}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color={theme === "dark" ? "#334155" : "#cbd5e1"}
        />
        <Controls
          showInteractive={false}
          className="!rounded-xl !border !border-slate-200 dark:!border-slate-800 !bg-white/95 dark:!bg-slate-900/95 !shadow-lg"
        />
        <MiniMap
          pannable
          zoomable
          className="!rounded-xl !border !border-slate-200 dark:!border-slate-800 !bg-white/90 dark:!bg-slate-900/90 !shadow-lg"
          nodeColor={(node) => {
            const d = (node as DecisionFlowNode).data;
            if (!d) return "#6366f1";
            if (d.decisionNode.type === "decision") return "#6366f1";
            return d.isNegativeResult ? "#f43f5e" : "#10b981";
          }}
        />
      </ReactFlow>

      {/* Top-left Toolbar: Orientation & Layout Controls */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-1 shadow-md">
          <button
            type="button"
            onClick={() => setOrientation("TB")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              orientation === "TB"
                ? "bg-amber-500 text-slate-950 font-semibold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Orientação Vertical (de cima para baixo)"
          >
            <ArrowDownUp className="w-3.5 h-3.5" />
            <span>Vertical</span>
          </button>
          <button
            type="button"
            onClick={() => setOrientation("LR")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              orientation === "LR"
                ? "bg-amber-500 text-slate-950 font-semibold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Orientação Horizontal (da esquerda para a direita)"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Horizontal</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetTree}
          title="Limpar ajustes manuais e reorganizar árvore automaticamente"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-amber-500/50 shadow-md transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
          <span>Reorganizar Árvore</span>
        </button>

        <button
          type="button"
          onClick={() => fitView({ padding: 0.22, duration: 350, maxZoom: 1.05 })}
          title="Centralizar todo o grafo"
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 shadow-md transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Enquadrar</span>
        </button>
      </div>

      {/* Top-right Legend */}
      <div className="hidden md:flex absolute top-3 right-3 z-10 items-center gap-3 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-md text-[11px] text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
          Questão / Tese
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
          Desfecho / SIM
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
          Negativa / NÃO
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full ring-2 ring-amber-400" />
          Nó Pai Ativo
        </span>
      </div>
    </div>
  );
}

export function DecisionGraph(props: DecisionGraphProps) {
  return (
    <ReactFlowProvider>
      <DecisionGraphInner {...props} />
    </ReactFlowProvider>
  );
}
