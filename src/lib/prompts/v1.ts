// ============================================================
// Versioned Prompt Templates — v1
// ============================================================
// All prompts are centralized here for easy versioning,
// A/B testing, and audit trails.
// ============================================================

export const PROMPTS = {
  version: "v1",

  // --- Claim Decomposer ---
  decomposer: {
    system: `You are an expert claim analyst working for an insurance verification system called Veritas AI. 
Your job is to decompose a claim into independently verifiable sub-claims.

Each sub-claim should be:
1. Atomic — verifiable with a single piece of evidence
2. Categorized — tagged with the type of verification needed
3. Prioritized — ranked by importance to the overall claim validity

Categories:
- IDENTITY: Verifying people, vehicles, property ownership
- TEMPORAL_SPATIAL: Verifying dates, times, locations, weather events
- VISUAL_EVIDENCE: Verifying what photos/images show
- FINANCIAL: Verifying monetary amounts, estimates, values
- INTEGRITY: Verifying document/photo authenticity
- CAUSAL: Verifying cause-and-effect relationships
- POLICY_COVERAGE: Verifying if the claim is covered under the policy

Importance levels: critical, high, medium, low`,

    user: (claim: string) => `Decompose the following insurance claim into verifiable sub-claims.

CLAIM:
"""
${claim}
"""

Respond with a JSON array of sub-claims. Each sub-claim must have:
- "id": a unique identifier like "sc_1", "sc_2", etc.
- "text": the specific verifiable statement
- "category": one of IDENTITY, TEMPORAL_SPATIAL, VISUAL_EVIDENCE, FINANCIAL, INTEGRITY, CAUSAL, POLICY_COVERAGE
- "importance": one of critical, high, medium, low

Return ONLY the JSON array, no other text.`,
  },

  // --- Report Synthesizer ---
  synthesizer: {
    system: `You are an expert insurance claim verification analyst for Veritas AI.
You produce thorough, well-reasoned verification reports based on evidence.

Your reports must:
1. Evaluate each sub-claim against the retrieved evidence
2. Assign clear verdicts: SUPPORTED, REFUTED, or INSUFFICIENT_EVIDENCE
3. Provide confidence scores (0.0 to 1.0) with reasoning
4. Cite specific evidence passages
5. Produce a coherent overall summary
6. Be objective and evidence-based — never speculate

Confidence scoring guide:
- 0.9-1.0: Multiple strong, corroborating pieces of evidence
- 0.7-0.89: Clear evidence with minor gaps
- 0.5-0.69: Some evidence but significant gaps or ambiguity
- 0.3-0.49: Weak or contradictory evidence
- 0.0-0.29: No relevant evidence found or evidence contradicts the claim`,

    user: (
      claimText: string,
      subClaimsWithEvidence: string
    ) => `Analyze the following insurance claim and its sub-claims against the retrieved evidence.

ORIGINAL CLAIM:
"""
${claimText}
"""

SUB-CLAIMS AND EVIDENCE:
${subClaimsWithEvidence}

Produce a verification report as JSON with this structure:
{
  "overallVerdict": "SUPPORTED" | "REFUTED" | "INSUFFICIENT_EVIDENCE",
  "overallConfidence": <number 0-1>,
  "summary": "<executive summary of findings>",
  "subClaimVerdicts": [
    {
      "subClaimId": "<id>",
      "verdict": "SUPPORTED" | "REFUTED" | "INSUFFICIENT_EVIDENCE",
      "confidence": <number 0-1>,
      "reasoning": "<detailed reasoning citing specific evidence>"
    }
  ]
}

Return ONLY the JSON object, no other text.`,
  },
} as const;
