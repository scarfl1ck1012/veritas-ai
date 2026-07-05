import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Veritas AI — Multimodal Claim Verification Engine",
  description:
    "Production-grade multi-agent system that decomposes claims into verifiable sub-claims, retrieves multimodal evidence via hybrid RAG, and produces structured verification reports with confidence scores.",
  keywords: [
    "AI",
    "claim verification",
    "RAG",
    "multi-agent",
    "insurance",
    "LLM",
    "pgvector",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <div className="gradient-bg" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
