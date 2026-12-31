import { NextResponse } from "next/server";
import { getSystemStatus, readDatabase } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await readDatabase();
    const status = getSystemStatus();
    return NextResponse.json({ db, status });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load state" },
      { status: 500 }
    );
  }
}
