import dagre from "@dagrejs/dagre";
import { MarkerType, Position, type Edge, type Node } from "@xyflow/react";
import type {
  CaseItem,
  DecisionNode,
  EdgeLabel,
  GraphOrientation,
} from "@/src/types/legal";

export const NODE_WIDTH = 288;
export const NODE_HEIGHT = 148;

export interface DecisionNodeFlowData extends Record<string, unknown> {
  decisionNode: DecisionNode;
  isRoot: boolean;
  isSelected: boolean;
  isNegativeResult: boolean;
  incomingEdgeLabel?: EdgeLabel;
  orientation: GraphOrientation;
}

export interface DecisionEdgeFlowData extends Record<string, unknown> {
  label: EdgeLabel;
}

export type DecisionFlowNode = Node<DecisionNodeFlowData, "decisionNodeCard">;
export type DecisionFlowEdge = Edge<DecisionEdgeFlowData, "decisionEdge">;

export interface BreadcrumbStep {
  node: DecisionNode;
  viaEdgeLabel?: EdgeLabel;
}

export function findRootNodeId(caseItem: CaseItem | null): string | null {
  if (!caseItem || caseItem.nodes.length === 0) return null;
  const targetIds = new Set(caseItem.edges.map((edge) => edge.target));
  const root = caseItem.nodes.find((node) => !targetIds.has(node.id));
  return root ? root.id : caseItem.nodes[0].id;
}

export function getDecisionPath(
  caseItem: CaseItem | null,
  targetNodeId: string | null
): BreadcrumbStep[] {
  if (!caseItem || !targetNodeId) return [];

  const nodeMap = new Map(caseItem.nodes.map((n) => [n.id, n]));
  const incomingEdgeByTarget = new Map(
    caseItem.edges.map((edge) => [edge.target, edge])
  );

  const steps: BreadcrumbStep[] = [];
  const visited = new Set<string>();
  let currentId: string | undefined = targetNodeId;

  while (currentId && !visited.has(currentId)) {
    visited.add(currentId);
    const node = nodeMap.get(currentId);
    if (!node) break;

    const incoming = incomingEdgeByTarget.get(currentId);
    steps.push({
      node,
      viaEdgeLabel: incoming?.label,
    });
    currentId = incoming?.source;
  }

  return steps.reverse();
}

export function isNegativeOutcomeNode(
  node: DecisionNode,
  incomingEdgeLabel?: EdgeLabel
): boolean {
  if (node.type !== "result") return false;

  const text = `${node.title} ${node.description}`.toLowerCase();
  const positiveKeywords = [
    "mantida",
    "procedente",
    "provido",
    "acolhid",
    "deferid",
    "dever de indenizar",
    "reconhecid",
    "concedid",
  ];
  const negativeKeywords = [
    "improcedente",
    "deserto",
    "deserção",
    "intempestivo",
    "intempestividade",
    "ausência",
    "extint",
    "extinção",
    "indeferid",
    "rejeitad",
    "negado",
    "sem mérito",
    "não ",
    "nao ",
  ];

  if (negativeKeywords.some((kw) => text.includes(kw))) {
    return true;
  }
  if (positiveKeywords.some((kw) => text.includes(kw))) {
    return false;
  }
  return incomingEdgeLabel === "NÃO";
}

export function computeDagreLayout(
  caseItem: CaseItem,
  orientation: GraphOrientation,
  savedPositions?: Record<string, { x: number; y: number }>,
  selectedNodeId?: string | null
): { nodes: DecisionFlowNode[]; edges: DecisionFlowEdge[] } {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: orientation,
    nodesep: orientation === "TB" ? 56 : 44,
    ranksep: orientation === "TB" ? 96 : 112,
    marginx: 32,
    marginy: 32,
  });

  const nodeIds = new Set(caseItem.nodes.map((n) => n.id));
  const rootId = findRootNodeId(caseItem);
  const incomingLabelByTarget = new Map<string, EdgeLabel>();

  for (const edge of caseItem.edges) {
    incomingLabelByTarget.set(edge.target, edge.label);
  }

  for (const node of caseItem.nodes) {
    dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  for (const edge of caseItem.edges) {
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
      dagreGraph.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(dagreGraph);

  const sourcePosition =
    orientation === "TB" ? Position.Bottom : Position.Right;
  const targetPosition = orientation === "TB" ? Position.Top : Position.Left;

  const flowNodes: DecisionFlowNode[] = caseItem.nodes.map((node) => {
    const dagrePos = dagreGraph.node(node.id);
    const manualPos = savedPositions?.[node.id];
    const incomingEdgeLabel = incomingLabelByTarget.get(node.id);

    const position = manualPos
      ? { x: manualPos.x, y: manualPos.y }
      : {
          x: (dagrePos?.x ?? 0) - NODE_WIDTH / 2,
          y: (dagrePos?.y ?? 0) - NODE_HEIGHT / 2,
        };

    return {
      id: node.id,
      type: "decisionNodeCard",
      position,
      sourcePosition,
      targetPosition,
      data: {
        decisionNode: node,
        isRoot: node.id === rootId,
        isSelected: node.id === selectedNodeId,
        isNegativeResult: isNegativeOutcomeNode(node, incomingEdgeLabel),
        incomingEdgeLabel,
        orientation,
      },
    };
  });

  const flowEdges: DecisionFlowEdge[] = caseItem.edges
    .filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target))
    .map((edge) => {
      const isNo = edge.label === "NÃO";
      const strokeColor = isNo ? "#f43f5e" : "#10b981";
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: "decisionEdge",
        animated: false,
        data: { label: edge.label },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 18,
          height: 18,
          color: strokeColor,
        },
        style: {
          stroke: strokeColor,
          strokeWidth: 2,
        },
      };
    });

  return { nodes: flowNodes, edges: flowEdges };
}
