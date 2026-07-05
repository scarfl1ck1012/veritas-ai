// ============================================================
// Veritas AI — Core Type Definitions
// ============================================================

// --- Claim Types ---

export type ClaimCategory =
  | "IDENTITY"
  | "TEMPORAL_SPATIAL"
  | "VISUAL_EVIDENCE"
  | "FINANCIAL"
  | "INTEGRITY"
  | "CAUSAL"
  | "POLICY_COVERAGE";

export type Verdict = "SUPPORTED" | "REFUTED" | "INSUFFICIENT_EVIDENCE";

export type AgentStep =
  | "analyze-image"
  | "analyze-audio"
  | "analyze-pdf"
  | "decompose"
  | "retrieve"
  | "synthesize"
  | "evaluate";

export type AgentStatus = "pending" | "running" | "complete" | "error";

export interface SubClaim {
  id: string;
  text: string;
  category: ClaimCategory;
  importance: "critical" | "high" | "medium" | "low";
}

export interface EvidenceMatch {
  chunkId: string;
  content: string;
  similarity: number;
  source: string;
  section: string;
  matchType: "semantic" | "keyword" | "hybrid";
}

export interface SubClaimVerdict {
  subClaim: SubClaim;
  verdict: Verdict;
  confidence: number; // 0-1
  evidence: EvidenceMatch[];
  reasoning: string;
}

export interface VerificationReport {
  id: string;
  claimText: string;
  overallVerdict: Verdict;
  overallConfidence: number;
  subClaimVerdicts: SubClaimVerdict[];
  summary: string;
  generatedAt: string;
  processingTimeMs: number;
  modelUsed: string;
  evaluationResult?: import("./agents/evaluator").EvaluationResult;
}

// --- Agent Trace Types (for UI) ---

export interface AgentTraceStep {
  step: AgentStep;
  status: AgentStatus;
  label: string;
  description: string;
  startedAt?: string;
  completedAt?: string;
  output?: unknown;
  error?: string;
}

// --- RAG Types ---

export interface DocumentChunk {
  id: string;
  content: string;
  source: string;
  section: string;
  chunkIndex: number;
  embedding?: number[];
}

export interface RetrievalResult {
  subClaimId: string;
  subClaimText: string;
  evidence: EvidenceMatch[];
}

// --- API Request/Response Types ---

export interface DecomposeRequest {
  claim: string;
}

export interface DecomposeResponse {
  subClaims: SubClaim[];
}

export interface RetrieveRequest {
  subClaims: SubClaim[];
}

export interface RetrieveResponse {
  results: RetrievalResult[];
}

export interface SynthesizeRequest {
  claimText: string;
  subClaims: SubClaim[];
  retrievalResults: RetrievalResult[];
}

export interface SynthesizeResponse {
  report: VerificationReport;
}
