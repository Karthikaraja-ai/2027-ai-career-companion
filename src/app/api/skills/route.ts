import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";

const PatchSkillSchema = z.object({
  id: z.string().min(1),
  proficiency: z
    .enum(["not_started", "learning", "practicing", "proficient", "demonstrated"])
    .optional(),
  practicalNotes: z.string().max(3000).optional(),
  addAssessmentScore: z.number().min(0).max(100).optional(),
  logRevisionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = PatchSkillSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid skill update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const idx = db.skills.findIndex((s) => s.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    }

    const current = db.skills[idx];
    const nextScores =
      parsed.data.addAssessmentScore !== undefined
        ? [...current.assessmentScores, parsed.data.addAssessmentScore]
        : current.assessmentScores;
    const nextRevisions =
      parsed.data.logRevisionDate &&
      !current.revisionDates.includes(parsed.data.logRevisionDate)
        ? [parsed.data.logRevisionDate, ...current.revisionDates]
        : current.revisionDates;

    db.skills[idx] = {
      ...current,
      proficiency: parsed.data.proficiency ?? current.proficiency,
      practicalNotes: parsed.data.practicalNotes ?? current.practicalNotes,
      assessmentScores: nextScores,
      revisionDates: nextRevisions,
      updatedAt: new Date().toISOString(),
    };

    await writeDatabase(db);
    return NextResponse.json({ skill: db.skills[idx] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update skill" },
      { status: 500 }
    );
  }
}
