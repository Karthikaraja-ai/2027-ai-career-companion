import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { generateId, getTodayIso } from "@/lib/utils";

const CreateProblemSchema = z.object({
  number: z.number().int().min(1).max(20000),
  title: z.string().trim().min(1).max(160),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  topic: z.string().trim().min(1).max(80),
  attempts: z.number().int().min(0).max(500).default(1),
  accepted: z.boolean().default(false),
  solutionApproach: z.string().max(4000).default(""),
  solvedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

const PatchProblemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(160).optional(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]).optional(),
  topic: z.string().trim().min(1).max(80).optional(),
  attempts: z.number().int().min(0).max(500).optional(),
  accepted: z.boolean().optional(),
  solutionApproach: z.string().max(4000).optional(),
  solvedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  logRevisionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateProblemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid LeetCode problem", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const now = new Date().toISOString();
    const problem = {
      id: generateId("lc"),
      ...parsed.data,
      solvedDate: parsed.data.accepted
        ? parsed.data.solvedDate ?? getTodayIso()
        : null,
      revisionDates: [],
      createdAt: now,
      updatedAt: now,
    };
    db.leetcodeProblems.unshift(problem);
    await writeDatabase(db);
    return NextResponse.json({ problem }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save problem" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = PatchProblemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid problem update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const idx = db.leetcodeProblems.findIndex((p) => p.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    const current = db.leetcodeProblems[idx];
    const nextAccepted = parsed.data.accepted ?? current.accepted;
    const nextRevisions =
      parsed.data.logRevisionDate &&
      !current.revisionDates.includes(parsed.data.logRevisionDate)
        ? [parsed.data.logRevisionDate, ...current.revisionDates]
        : current.revisionDates;

    db.leetcodeProblems[idx] = {
      ...current,
      title: parsed.data.title ?? current.title,
      difficulty: parsed.data.difficulty ?? current.difficulty,
      topic: parsed.data.topic ?? current.topic,
      attempts: parsed.data.attempts ?? current.attempts,
      accepted: nextAccepted,
      solutionApproach: parsed.data.solutionApproach ?? current.solutionApproach,
      solvedDate:
        parsed.data.solvedDate !== undefined
          ? parsed.data.solvedDate
          : nextAccepted
            ? current.solvedDate ?? getTodayIso()
            : null,
      revisionDates: nextRevisions,
      updatedAt: new Date().toISOString(),
    };

    await writeDatabase(db);
    return NextResponse.json({ problem: db.leetcodeProblems[idx] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update problem" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing problem id" }, { status: 400 });
    }
    const db = await readDatabase();
    db.leetcodeProblems = db.leetcodeProblems.filter((p) => p.id !== id);
    await writeDatabase(db);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete problem" },
      { status: 500 }
    );
  }
}
