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

import { ClerkProvider } from "@clerk/nextjs";
import { Navbar } from "@/components/Navbar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#6366f1",
          colorBackground: "#111111",
        },
      }}
    >
      <html lang="en" className="dark" suppressHydrationWarning>
        <body className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col`} suppressHydrationWarning>
          <div className="gradient-bg" aria-hidden="true" />
          <Navbar />
          <main className="flex-1 flex flex-col">
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}
