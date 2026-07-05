// ============================================================
// API: /api/init-db — Database Initialization
// ============================================================
import { NextResponse } from "next/server";
import { initializeDatabase } from "@/lib/db";

export const maxDuration = 30;

export async function POST() {
  try {
    await initializeDatabase();
    return NextResponse.json({
      success: true,
      message: "Database initialized successfully",
    });
  } catch (error) {
    console.error("DB init error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "DB initialization failed" },
      { status: 500 }
    );
  }
}
