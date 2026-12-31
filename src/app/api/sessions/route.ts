import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { generateId } from "@/lib/utils";

const SessionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  track: z.enum(["AI Career", "TCS NQT", "Projects", "Revision"]),
  topic: z.string().trim().min(1).max(160),
  minutes: z.number().int().min(5).max(480),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = SessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid study session", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const session = {
      id: generateId("sess"),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    db.studySessions.unshift(session);
    await writeDatabase(db);
    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to log study session" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing session id" }, { status: 400 });
    const db = await readDatabase();
    db.studySessions = db.studySessions.filter((s) => s.id !== id);
    await writeDatabase(db);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete session" },
      { status: 500 }
    );
  }
}
