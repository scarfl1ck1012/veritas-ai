import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  real,
  jsonb,
  index,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ============================================================
// Custom pgvector column type
// ============================================================
// Drizzle doesn't have native pgvector support, so we define
// a custom column using `customType` approach via raw SQL.
// We'll handle vector operations via raw SQL queries.
// ============================================================

// --- Source Documents ---
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  source: varchar("source", { length: 512 }).notNull(),
  content: text("content").notNull(),
  documentType: varchar("document_type", { length: 100 }).notNull().default("policy"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- Document Chunks (with vector embeddings) ---
export const documentChunks = pgTable(
  "document_chunks",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .references(() => documents.id, { onDelete: "cascade" })
      .notNull(),
    content: text("content").notNull(),
    section: varchar("section", { length: 512 }).default(""),
    chunkIndex: integer("chunk_index").notNull(),
    tokenCount: integer("token_count").default(0),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    // embedding column is created via raw SQL migration (vector(3072))
  },
  (table) => [
    index("idx_chunks_document_id").on(table.documentId),
    index("idx_chunks_section").on(table.section),
  ]
);

// --- Claims ---
export const claims = pgTable("claims", {
  id: serial("id").primaryKey(),
  claimText: text("claim_text").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// --- Verification Reports ---
export const verificationReports = pgTable("verification_reports", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  claimId: integer("claim_id")
    .references(() => claims.id, { onDelete: "cascade" })
    .notNull(),
  overallVerdict: varchar("overall_verdict", { length: 50 }).notNull(),
  overallConfidence: real("overall_confidence").notNull(),
  reportData: jsonb("report_data").$type<Record<string, unknown>>().notNull(),
  summary: text("summary").notNull(),
  modelUsed: varchar("model_used", { length: 100 }).notNull(),
  processingTimeMs: integer("processing_time_ms").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// Raw SQL for pgvector setup (run via migration)
// ============================================================
export const setupSQL = sql`
  -- Enable pgvector extension
  CREATE EXTENSION IF NOT EXISTS vector;

  -- Add embedding column to document_chunks (if not exists)
  DO $$
  BEGIN
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_name = 'document_chunks' AND column_name = 'embedding'
    ) THEN
      ALTER TABLE document_chunks ADD COLUMN embedding vector(3072);
    END IF;
  END $$;

  -- Create HNSW index for fast cosine similarity search
  CREATE INDEX IF NOT EXISTS idx_chunks_embedding_hnsw
  ON document_chunks
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

  -- Create GIN index for full-text search
  ALTER TABLE document_chunks
  ADD COLUMN IF NOT EXISTS tsv tsvector
  GENERATED ALWAYS AS (to_tsvector('english', content)) STORED;

  CREATE INDEX IF NOT EXISTS idx_chunks_tsv
  ON document_chunks USING gin(tsv);
`;
