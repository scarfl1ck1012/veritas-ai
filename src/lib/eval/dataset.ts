// ============================================================
// Golden Evaluation Dataset
// ============================================================
// Annotated test claims for automated evaluation.
// Each case has ground truth verdicts and expected evidence sources.
// ============================================================

import type { EvalCase } from "./harness";

export const EVAL_DATASET: EvalCase[] = [
  {
    id: "eval_001",
    claim:
      "My 2021 Toyota Camry sustained significant hail damage on March 15, 2024 while parked at my home in Denver, CO. The damage includes approximately 50 dents across the hood, roof, and trunk. I obtained a repair estimate of $8,500 from a local body shop for paintless dent repair.",
    groundTruth: {
      overallVerdict: "SUPPORTED",
      subVerdicts: {
        sc_1: "INSUFFICIENT_EVIDENCE", // Vehicle ownership — can't verify from policy docs
        sc_2: "SUPPORTED", // Hail in Denver — weather verification
        sc_3: "SUPPORTED", // 50 dents + PDR — consistent with hail
        sc_4: "SUPPORTED", // $8,500 estimate — within benchmark range
      },
    },
    expectedEvidenceSources: [
      "Standard Auto Insurance Policy",
      "Claims Investigation Guidelines",
    ],
  },
  {
    id: "eval_002",
    claim:
      "A pipe burst in the upstairs bathroom on January 5, 2024, causing water damage to the ceiling and walls of the living room below. The water also damaged our hardwood floors and a leather sofa. We have obtained a repair estimate of $22,000.",
    groundTruth: {
      overallVerdict: "SUPPORTED",
      subVerdicts: {
        sc_1: "SUPPORTED", // Sudden pipe burst — covered peril
        sc_2: "SUPPORTED", // Water damage to ceiling/walls — typical
        sc_3: "SUPPORTED", // Floor damage — covered under contents
        sc_4: "SUPPORTED", // $22,000 — within moderate-severe range
      },
    },
    expectedEvidenceSources: [
      "Home Insurance Policy",
      "Claims Investigation Guidelines",
    ],
  },
  {
    id: "eval_003",
    claim:
      "A fire started in my kitchen on February 20, 2024 due to a faulty electrical outlet. The fire caused $45,000 in damage to the kitchen and adjacent dining room. I increased my coverage limits just 2 weeks before the incident.",
    groundTruth: {
      overallVerdict: "INSUFFICIENT_EVIDENCE",
      subVerdicts: {
        sc_1: "SUPPORTED", // Fire damage — covered peril
        sc_2: "INSUFFICIENT_EVIDENCE", // Electrical cause — needs investigation
        sc_3: "SUPPORTED", // $45,000 — plausible for kitchen fire
        sc_4: "REFUTED", // Recent coverage increase — fraud red flag
      },
    },
    expectedEvidenceSources: [
      "Home Insurance Policy",
      "Claims Investigation Guidelines",
    ],
  },
  {
    id: "eval_004",
    claim:
      "My car was stolen from the mall parking lot on April 10, 2024. I had comprehensive coverage. The vehicle was a 2019 Honda Civic valued at $18,000. I filed a police report the same day.",
    groundTruth: {
      overallVerdict: "SUPPORTED",
      subVerdicts: {
        sc_1: "SUPPORTED", // Theft — covered under comprehensive
        sc_2: "INSUFFICIENT_EVIDENCE", // Location/date — can't verify
        sc_3: "SUPPORTED", // $18,000 value — reasonable for 2019 Civic
        sc_4: "SUPPORTED", // Police report filed — proper procedure
      },
    },
    expectedEvidenceSources: [
      "Standard Auto Insurance Policy",
    ],
  },
  {
    id: "eval_005",
    claim:
      "During a severe thunderstorm on June 1, 2024, a tree fell on my detached garage, causing the roof to collapse. The estimated repair cost is $35,000. My homeowner's policy covers other structures.",
    groundTruth: {
      overallVerdict: "SUPPORTED",
      subVerdicts: {
        sc_1: "SUPPORTED", // Storm damage — covered peril
        sc_2: "SUPPORTED", // Detached garage — Section B coverage
        sc_3: "INSUFFICIENT_EVIDENCE", // $35,000 — need to check vs 10% limit
        sc_4: "SUPPORTED", // Tree fall — windstorm coverage
      },
    },
    expectedEvidenceSources: [
      "Home Insurance Policy",
    ],
  },
];
