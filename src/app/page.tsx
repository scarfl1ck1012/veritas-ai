import Link from "next/link";

const TECH_BADGES = [
  "Next.js",
  "Gemini AI",
  "pgvector",
  "Hybrid RAG",
  "Multi-Agent",
  "Neon PostgreSQL",
  "Vercel",
  "TypeScript",
];

const HF_TASKS = [
  "Document QA",
  "Zero-Shot Classification",
  "Summarization",
  "Sentence Similarity",
  "Text Ranking",
  "Text Classification",
  "Table QA",
  "Feature Extraction",
];

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      {/* Hero */}
      <div className="text-center max-w-4xl mx-auto">
        {/* Logo Mark */}
        <div className="mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-500/20">
            <svg
              className="w-10 h-10 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-bold mb-4 animate-fade-in animate-fade-in-delay-1">
          <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-purple-400 bg-clip-text text-transparent">
            Veritas AI
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-text-secondary mb-3 animate-fade-in animate-fade-in-delay-2">
          Multimodal Claim Verification Engine
        </p>

        <p className="text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in animate-fade-in-delay-3">
          A production-grade multi-agent system that decomposes claims into
          verifiable sub-claims, retrieves evidence via hybrid RAG
          (semantic + keyword + reciprocal rank fusion), and generates
          structured verification reports with confidence scores and citations.
        </p>

        {/* CTA */}
        <div className="flex items-center justify-center gap-4 mb-16 animate-fade-in animate-fade-in-delay-3">
          <Link
            href="/verify"
            id="start-verification-btn"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-white font-semibold text-lg shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 hover:scale-[1.02] transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            Start Verification
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-border text-text-secondary font-semibold text-lg hover:border-border-hover hover:text-text-primary transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            GitHub
          </a>
        </div>

        {/* Architecture Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16 max-w-3xl mx-auto">
          {[
            {
              icon: "🧠",
              title: "Claim Decomposer",
              desc: "Breaks claims into atomic, independently verifiable sub-claims with categorization",
            },
            {
              icon: "🔍",
              title: "Hybrid RAG Retriever",
              desc: "Semantic + keyword search with reciprocal rank fusion over pgvector",
            },
            {
              icon: "📝",
              title: "Report Synthesizer",
              desc: "Generates structured verdicts with confidence scores and evidence citations",
            },
          ].map((card, i) => (
            <div
              key={card.title}
              className={`glass-card p-6 text-left animate-fade-in animate-fade-in-delay-${i + 1}`}
            >
              <div className="text-3xl mb-3">{card.icon}</div>
              <h3 className="text-text-primary font-semibold mb-2">
                {card.title}
              </h3>
              <p className="text-text-muted text-sm leading-relaxed">
                {card.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Tech Stack */}
        <div className="mb-10">
          <p className="text-xs uppercase tracking-wider text-text-muted mb-4">
            Tech Stack
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {TECH_BADGES.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1.5 rounded-lg bg-surface-2 border border-border text-text-secondary text-xs font-medium hover:border-brand-500/30 hover:text-brand-300 transition-colors duration-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* HuggingFace Tasks */}
        <div>
          <p className="text-xs uppercase tracking-wider text-text-muted mb-4">
            HuggingFace Tasks Integrated
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {HF_TASKS.map((task) => (
              <span
                key={task}
                className="px-3 py-1.5 rounded-lg bg-brand-900/20 border border-brand-700/20 text-brand-300 text-xs font-medium"
              >
                🤗 {task}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 text-text-muted text-sm">
        Built as an AI Engineering portfolio project · Powered by Gemini API (free tier)
      </footer>
    </main>
  );
}
