import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";

const ProfilePatchSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  primaryGoal: z.string().trim().min(1).max(160).optional(),
  secondaryGoal: z.string().trim().min(1).max(120).optional(),
  dailyTargetMinutes: z.number().int().min(30).max(720).optional(),
  aiDailyMinutes: z.number().int().min(15).max(600).optional(),
  nqtDailyMinutes: z.number().int().min(0).max(360).optional(),
  currentPhase: z.string().trim().min(1).max(120).optional(),
  preferredLanguage: z.enum(["english", "tamil-english"]).optional(),
  motto: z.string().trim().min(1).max(200).optional(),
});

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = ProfilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile fields", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    db.profile = { ...db.profile, ...parsed.data };
    await writeDatabase(db);
    return NextResponse.json({ profile: db.profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update profile" },
      { status: 500 }
    );
  }
}
