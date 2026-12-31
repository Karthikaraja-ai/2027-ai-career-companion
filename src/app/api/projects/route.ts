import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { generateId } from "@/lib/utils";

const MilestoneSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(160),
  completed: z.boolean(),
});

const CreateProjectSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().max(1000).default(""),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  technologies: z.array(z.string()).default([]),
  objectives: z.array(z.string()).default([]),
  milestones: z.array(z.string()).default([]),
});

const PatchProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(140).optional(),
  description: z.string().max(1000).optional(),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
  technologies: z.array(z.string()).optional(),
  objectives: z.array(z.string()).optional(),
  milestones: z.array(MilestoneSchema).optional(),
  githubUrl: z.string().max(300).optional(),
  deploymentUrl: z.string().max(300).optional(),
  docsUrl: z.string().max(300).optional(),
  debuggingNotes: z.string().max(4000).optional(),
  finalReview: z.string().max(3000).optional(),
  status: z.enum(["planned", "in_progress", "completed"]).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid project payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const project = {
      id: generateId("proj"),
      title: parsed.data.title,
      description: parsed.data.description,
      difficulty: parsed.data.difficulty,
      technologies: parsed.data.technologies.filter(Boolean),
      objectives: parsed.data.objectives.filter(Boolean),
      milestones: parsed.data.milestones
        .filter((m) => m.trim().length > 0)
        .map((title) => ({ id: generateId("ms"), title: title.trim(), completed: false })),
      githubUrl: "",
      deploymentUrl: "",
      docsUrl: "",
      debuggingNotes: "",
      finalReview: "",
      status: "planned" as const,
      createdAt: new Date().toISOString(),
    };
    db.projects.unshift(project);
    await writeDatabase(db);
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create project" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = PatchProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid project update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = await readDatabase();
    const idx = db.projects.findIndex((p) => p.id === parsed.data.id);
    if (idx === -1) return NextResponse.json({ error: "Project not found" }, { status: 404 });
    db.projects[idx] = { ...db.projects[idx], ...parsed.data };
    await writeDatabase(db);
    return NextResponse.json({ project: db.projects[idx] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing project id" }, { status: 400 });
    const db = await readDatabase();
    db.projects = db.projects.filter((p) => p.id !== id);
    await writeDatabase(db);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete project" },
      { status: 500 }
    );
  }
}
