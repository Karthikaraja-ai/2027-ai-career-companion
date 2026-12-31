import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { generateId } from "@/lib/utils";

const CreateNoteSchema = z.object({
  title: z.string().trim().min(1, "Note title is required").max(160),
  subject: z.string().trim().min(1).max(80),
  content: z.string().max(8000).default(""),
  codeSnippet: z.string().max(4000).default(""),
  difficult: z.boolean().default(false),
  needsRevision: z.boolean().default(false),
  nextRevisionDate: z.string().nullable().optional(),
});

const PatchNoteSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(160).optional(),
  subject: z.string().trim().min(1).max(80).optional(),
  content: z.string().max(8000).optional(),
  codeSnippet: z.string().max(4000).optional(),
  difficult: z.boolean().optional(),
  needsRevision: z.boolean().optional(),
  nextRevisionDate: z.string().nullable().optional(),
  revisionCount: z.number().int().min(0).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid note data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const now = new Date().toISOString();
    const db = await readDatabase();
    const note = {
      id: generateId("note"),
      ...parsed.data,
      nextRevisionDate: parsed.data.nextRevisionDate ?? null,
      revisionCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    db.notes.unshift(note);
    await writeDatabase(db);
    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save note" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = PatchNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid note update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const idx = db.notes.findIndex((n) => n.id === parsed.data.id);
    if (idx === -1) return NextResponse.json({ error: "Note not found" }, { status: 404 });
    db.notes[idx] = {
      ...db.notes[idx],
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    await writeDatabase(db);
    return NextResponse.json({ note: db.notes[idx] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update note" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing note id" }, { status: 400 });
    const db = await readDatabase();
    db.notes = db.notes.filter((n) => n.id !== id);
    await writeDatabase(db);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete note" },
      { status: 500 }
    );
  }
}
