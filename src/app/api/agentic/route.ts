import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";

const AgenticSchema = z.object({
  moduleId: z.string().min(1),
  completed: z.boolean().optional(),
  notes: z.string().max(3000).optional(),
  quizScore: z.number().min(0).max(100).nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AgenticSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid module progress", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const existing = db.agenticProgress[parsed.data.moduleId] ?? {
      moduleId: parsed.data.moduleId,
      completed: false,
      notes: "",
      quizScore: null,
      updatedAt: new Date().toISOString(),
    };
    db.agenticProgress[parsed.data.moduleId] = {
      ...existing,
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    await writeDatabase(db);
    return NextResponse.json({ progress: db.agenticProgress[parsed.data.moduleId] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update Agentic module" },
      { status: 500 }
    );
  }
}
