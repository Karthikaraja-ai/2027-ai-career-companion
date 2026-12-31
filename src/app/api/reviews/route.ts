import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { generateId } from "@/lib/utils";

const ReviewSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
  learned: z.string().max(4000).default(""),
  completed: z.string().max(4000).default(""),
  wentWell: z.string().max(4000).default(""),
  weakAreas: z.string().max(4000).default(""),
  revisionTopics: z.string().max(4000).default(""),
  nextMonthPlan: z.string().max(4000).default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid monthly review", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const idx = db.monthlyReviews.findIndex((r) => r.month === parsed.data.month);
    const now = new Date().toISOString();
    const review = {
      id: idx >= 0 ? db.monthlyReviews[idx].id : generateId("rev"),
      ...parsed.data,
      updatedAt: now,
    };
    if (idx >= 0) {
      db.monthlyReviews[idx] = review;
    } else {
      db.monthlyReviews.unshift(review);
    }
    await writeDatabase(db);
    return NextResponse.json({ review });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save monthly review" },
      { status: 500 }
    );
  }
}
