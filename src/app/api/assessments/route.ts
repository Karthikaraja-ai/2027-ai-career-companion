import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { generateId } from "@/lib/utils";

const AssessmentSchema = z.object({
  scope: z.enum(["lesson", "nqt", "agentic"]),
  refId: z.string().min(1),
  title: z.string().min(1).max(160),
  score: z.number().int().min(0),
  total: z.number().int().min(1),
  durationSeconds: z.number().int().min(0).default(0),
  weakTopics: z.array(z.string()).default([]),
});

const NqtConfigSchema = z.object({
  examName: z.string().trim().min(1).max(120),
  lastUpdated: z.string().min(1),
  notes: z.string().max(600),
  sections: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        questions: z.number().int().min(1).max(200),
        durationMinutes: z.number().int().min(1).max(240),
        part: z.enum(["Foundation", "Advanced"]),
      })
    )
    .min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AssessmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assessment payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const accuracy = Math.round((parsed.data.score / parsed.data.total) * 1000) / 10;
    const result = {
      id: generateId("assess"),
      ...parsed.data,
      accuracy,
      createdAt: new Date().toISOString(),
    };
    db.assessmentResults.unshift(result);
    await writeDatabase(db);
    return NextResponse.json({ result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save assessment" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = NqtConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid NQT config", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    db.nqtConfig = parsed.data;
    await writeDatabase(db);
    return NextResponse.json({ nqtConfig: db.nqtConfig });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update NQT config" },
      { status: 500 }
    );
  }
}
