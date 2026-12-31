import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";

const LessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  subjectSlug: z.string().min(1),
  completed: z.boolean().optional(),
  knowledgeCheckScore: z.number().min(0).max(100).nullable().optional(),
  assessmentScore: z.number().min(0).max(100).nullable().optional(),
  needsRevision: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LessonProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid lesson progress", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const existing = db.lessonProgress[parsed.data.lessonId] ?? {
      lessonId: parsed.data.lessonId,
      subjectSlug: parsed.data.subjectSlug,
      completed: false,
      knowledgeCheckScore: null,
      assessmentScore: null,
      completedAt: null,
      needsRevision: false,
    };

    const nextCompleted = parsed.data.completed ?? existing.completed;
    db.lessonProgress[parsed.data.lessonId] = {
      ...existing,
      ...parsed.data,
      completed: nextCompleted,
      completedAt: nextCompleted ? existing.completedAt ?? new Date().toISOString() : null,
    };

    await writeDatabase(db);
    return NextResponse.json({ progress: db.lessonProgress[parsed.data.lessonId] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save lesson progress" },
      { status: 500 }
    );
  }
}
