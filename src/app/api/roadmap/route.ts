import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";

const StatusSchema = z.enum(["not_started", "in_progress", "completed", "needs_revision"]);

const RoadmapPatchSchema = z.object({
  activeMonthId: z.string().min(1).optional(),
  activeWeekId: z.string().min(1).optional(),
  monthStatus: z.object({ id: z.string().min(1), status: StatusSchema }).optional(),
  weekStatus: z.object({ id: z.string().min(1), status: StatusSchema }).optional(),
  topicToggle: z.object({ key: z.string().min(1), completed: z.boolean() }).optional(),
});

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = RoadmapPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid roadmap update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    if (parsed.data.activeMonthId) {
      db.roadmap.activeMonthId = parsed.data.activeMonthId;
    }
    if (parsed.data.activeWeekId) {
      db.roadmap.activeWeekId = parsed.data.activeWeekId;
    }
    if (parsed.data.monthStatus) {
      db.roadmap.monthStatuses[parsed.data.monthStatus.id] = parsed.data.monthStatus.status;
    }
    if (parsed.data.weekStatus) {
      db.roadmap.weekStatuses[parsed.data.weekStatus.id] = parsed.data.weekStatus.status;
    }
    if (parsed.data.topicToggle) {
      db.roadmap.topicCompleted[parsed.data.topicToggle.key] = parsed.data.topicToggle.completed;
    }

    await writeDatabase(db);
    return NextResponse.json({ roadmap: db.roadmap });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update roadmap" },
      { status: 500 }
    );
  }
}
