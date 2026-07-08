import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// ============================================================
// Neon Serverless Client
// ============================================================
// Uses HTTP-based queries (no persistent connections needed).
// Perfect for Vercel serverless functions.
// ============================================================

function getDbUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL environment variable is not set. " +
      "Get your connection string from https://console.neon.tech"
    );
  }
  return url;
}

// Raw SQL client for pgvector operations
export function getSql() {
  return neon(getDbUrl());
}

// Drizzle ORM client for typed queries
export function getDb() {
  const sql = neon(getDbUrl());
  return drizzle(sql, { schema });
}

// ============================================================
// Database initialization (run once on first deploy)
// ============================================================
export async function initializeDatabase() {
  const sql = getSql();

  // Enable pgvector
  await sql`CREATE EXTENSION IF NOT EXISTS vector`;

  // Create tables
  await sql`
    CREATE TABLE IF NOT EXISTS documents (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      source VARCHAR(512) NOT NULL,
      content TEXT NOT NULL,
      document_type VARCHAR(100) NOT NULL DEFAULT 'policy',
      metadata JSONB DEFAULT '{}',
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS document_chunks (
      id SERIAL PRIMARY KEY,
      document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      section VARCHAR(512) DEFAULT '',
      chunk_index INTEGER NOT NULL,
      token_count INTEGER DEFAULT 0,
      metadata JSONB DEFAULT '{}',
      embedding vector(3072),
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS claims (
      id SERIAL PRIMARY KEY,
      claim_text TEXT NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT NOW() NOT NULL,
      completed_at TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS verification_reports (
      id SERIAL PRIMARY KEY,
      claim_id INTEGER NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
      overall_verdict VARCHAR(50) NOT NULL,
      overall_confidence REAL NOT NULL,
      report_data JSONB NOT NULL,
      summary TEXT NOT NULL,
      model_used VARCHAR(100) NOT NULL,
      processing_time_ms INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `;

  // Add user_id column if it doesn't exist (for Phase 4 Clerk integration)
  await sql`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'verification_reports' AND column_name = 'user_id'
      ) THEN
        ALTER TABLE verification_reports ADD COLUMN user_id VARCHAR(255);
      END IF;
    END $$;
  `;

  // Create indexes
  await sql`CREATE INDEX IF NOT EXISTS idx_chunks_document_id ON document_chunks(document_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_chunks_section ON document_chunks(section)`;

  // HNSW index for vector similarity search
  await sql`
    CREATE INDEX IF NOT EXISTS idx_chunks_embedding_hnsw
    ON document_chunks
    USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64)
  `;

  // Full-text search column and index
  await sql`
    ALTER TABLE document_chunks
    ADD COLUMN IF NOT EXISTS tsv tsvector
    GENERATED ALWAYS AS (to_tsvector('english', content)) STORED
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_chunks_tsv
    ON document_chunks USING gin(tsv)
  `;

  console.log("✅ Database initialized successfully");
}
