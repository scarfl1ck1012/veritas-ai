// ============================================================
// Hybrid Retriever — Semantic + Keyword + Reciprocal Rank Fusion
// ============================================================
import { getSql } from "@/lib/db";
import { generateEmbedding } from "@/lib/ai/gemini";
import type { EvidenceMatch } from "@/lib/types";

interface RawMatch {
  id: number;
  content: string;
  source: string;
  section: string;
  similarity?: number;
  rank?: number;
}

// --- Semantic (Dense) Search via pgvector ---
async function semanticSearch(
  query: string,
  topK = 10
): Promise<RawMatch[]> {
  const sql = getSql();
  const embedding = await generateEmbedding(query);
  const embeddingStr = `[${embedding.join(",")}]`;

  const rows = await sql`
    SELECT
      dc.id,
      dc.content,
      d.title AS source,
      dc.section,
      1 - (dc.embedding <=> ${embeddingStr}::vector) AS similarity
    FROM document_chunks dc
    JOIN documents d ON d.id = dc.document_id
    WHERE dc.embedding IS NOT NULL
    ORDER BY dc.embedding <=> ${embeddingStr}::vector
    LIMIT ${topK}
  `;

  return rows.map((r) => ({
    id: Number(r.id),
    content: String(r.content),
    source: String(r.source),
    section: String(r.section || ""),
    similarity: Number(r.similarity),
  }));
}

// --- Keyword (Sparse) Search via PostgreSQL ts_vector ---
async function keywordSearch(
  query: string,
  topK = 10
): Promise<RawMatch[]> {
  const sql = getSql();

  // Convert query to tsquery format
  const tsQuery = query
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean)
    .join(" | ");

  if (!tsQuery) return [];

  const rows = await sql`
    SELECT
      dc.id,
      dc.content,
      d.title AS source,
      dc.section,
      ts_rank(dc.tsv, to_tsquery('english', ${tsQuery})) AS rank
    FROM document_chunks dc
    JOIN documents d ON d.id = dc.document_id
    WHERE dc.tsv @@ to_tsquery('english', ${tsQuery})
    ORDER BY rank DESC
    LIMIT ${topK}
  `;

  return rows.map((r) => ({
    id: Number(r.id),
    content: String(r.content),
    source: String(r.source),
    section: String(r.section || ""),
    rank: Number(r.rank),
  }));
}

// --- Reciprocal Rank Fusion ---
function reciprocalRankFusion(
  semanticResults: RawMatch[],
  keywordResults: RawMatch[],
  k = 60
): RawMatch[] {
  const scoreMap = new Map<number, { match: RawMatch; score: number }>();

  // Score semantic results
  semanticResults.forEach((match, idx) => {
    const score = 1 / (k + idx + 1);
    const existing = scoreMap.get(match.id);
    if (existing) {
      existing.score += score;
    } else {
      scoreMap.set(match.id, { match, score });
    }
  });

  // Score keyword results
  keywordResults.forEach((match, idx) => {
    const score = 1 / (k + idx + 1);
    const existing = scoreMap.get(match.id);
    if (existing) {
      existing.score += score;
    } else {
      scoreMap.set(match.id, { match, score });
    }
  });

  // Sort by fused score
  return Array.from(scoreMap.values())
    .sort((a, b) => b.score - a.score)
    .map((entry) => ({
      ...entry.match,
      similarity: entry.score,
    }));
}

// --- Main Hybrid Retrieval ---
export async function hybridRetrieve(
  query: string,
  topK = 5
): Promise<EvidenceMatch[]> {
  // Run both searches in parallel
  const [semanticResults, keywordResults] = await Promise.all([
    semanticSearch(query, topK * 2),
    keywordSearch(query, topK * 2),
  ]);

  // Fuse results
  const fused = reciprocalRankFusion(semanticResults, keywordResults);

  // Take top K
  return fused.slice(0, topK).map((r) => ({
    chunkId: String(r.id),
    content: r.content,
    similarity: r.similarity || 0,
    source: r.source,
    section: r.section,
    matchType: "hybrid" as const,
  }));
}
