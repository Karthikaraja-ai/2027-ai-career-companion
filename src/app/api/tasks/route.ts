import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { generateId } from "@/lib/utils";

const CATEGORIES = [
  "Python",
  "AI/ML Learning",
  "Agentic AI",
  "TCS NQT",
  "Coding Practice",
  "Projects",
  "Revision",
  "Personal Growth",
] as const;

const CreateTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(160),
  category: z.enum(CATEGORIES),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  durationMinutes: z.number().int().min(5).max(480).default(30),
  notes: z.string().max(600).default(""),
  roadmapRef: z.string().max(120).nullable().optional(),
});

const PatchTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(160).optional(),
  category: z.enum(CATEGORIES).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  durationMinutes: z.number().int().min(5).max(480).optional(),
  notes: z.string().max(600).optional(),
  completed: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid task data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const task = {
      id: generateId("task"),
      ...parsed.data,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    db.tasks.unshift(task);
    await writeDatabase(db);
    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create task" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = PatchTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid task update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const idx = db.tasks.findIndex((t) => t.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    const current = db.tasks[idx];
    const completed = parsed.data.completed ?? current.completed;
    db.tasks[idx] = {
      ...current,
      ...parsed.data,
      completed,
      completedAt:
        parsed.data.completed === undefined
          ? current.completedAt
          : completed
            ? new Date().toISOString()
            : null,
    };
    await writeDatabase(db);
    return NextResponse.json({ task: db.tasks[idx] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update task" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing task id" }, { status: 400 });
    }
    const db = await readDatabase();
    const before = db.tasks.length;
    db.tasks = db.tasks.filter((t) => t.id !== id);
    if (db.tasks.length === before) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    await writeDatabase(db);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete task" },
      { status: 500 }
    );
  }
}
