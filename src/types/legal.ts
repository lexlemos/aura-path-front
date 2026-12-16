export type ReferenceType = "jurisprudence" | "law" | "doctrine";
export type NodeType = "decision" | "result";
export type EdgeLabel = "SIM" | "NÃO";

export interface ReferenceItem {
  id: string;
  type: ReferenceType;
  title: string;
  url?: string | null;
}

export interface DecisionNode {
  id: string;
  type: NodeType;
  title: string;
  description: string;
  references: ReferenceItem[];
}

export interface Relationship {
  id: string;
  source: string;
  target: string;
  label: EdgeLabel;
}

export interface CaseItem {
  id: string;
  title: string;
  nodes: DecisionNode[];
  edges: Relationship[];
}

export interface CreateCaseRequest {
  title: string;
}

export interface AnalyzeRequest {
  prompt: string;
  parent_node_id: string;
}

export interface AnalyzeResponse {
  node: DecisionNode;
  edge: Relationship;
}

export interface DeleteResponse {
  ok: boolean;
  case_id: string;
}

export interface HealthResponse {
  status: string;
  message: string;
}

export type ApiStatus = "checking" | "online" | "offline";

export type CalibrationRating = "up" | "down";

export interface NodeFeedback {
  caseId: string;
  nodeId: string;
  rating: CalibrationRating;
  comment?: string;
  createdAt: string;
}

export interface ChatAnalysisEntry {
  id: string;
  caseId: string;
  parentNodeId: string;
  parentNodeTitle: string;
  prompt: string;
  node: DecisionNode;
  edge: Relationship;
  createdAt: string;
}

export type GraphOrientation = "TB" | "LR";

export type PlanTierId = "pilot" | "individual" | "office";

export interface PlanQuotaInfo {
  planId: PlanTierId;
  sessionQueries: number;
  monthlyLimit: number;
  extraCredits: number;
}
