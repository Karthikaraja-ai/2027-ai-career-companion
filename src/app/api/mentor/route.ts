import { NextResponse } from "next/server";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/storage";
import { buildMentorSystemPrompt, callExternalLlm } from "@/lib/llm";
import { generateId } from "@/lib/utils";

const MentorRequestSchema = z.object({
  conversationId: z.string().optional(),
  subject: z.string().trim().min(1).max(80).default("Python Programming"),
  languageMode: z.enum(["english", "tamil-english"]).default("english"),
  message: z.string().trim().min(1, "Message cannot be empty").max(4000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = MentorRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid message", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const now = new Date().toISOString();

    let conv = parsed.data.conversationId
      ? db.conversations.find((c) => c.id === parsed.data.conversationId)
      : undefined;

    if (!conv) {
      conv = {
        id: generateId("conv"),
        title: parsed.data.message.slice(0, 48),
        subject: parsed.data.subject,
        languageMode: parsed.data.languageMode,
        messages: [],
        createdAt: now,
        updatedAt: now,
      };
      db.conversations.unshift(conv);
    } else {
      conv.subject = parsed.data.subject;
      conv.languageMode = parsed.data.languageMode;
      conv.updatedAt = now;
    }

    const historyBefore = [...conv.messages];
    const systemPrompt = buildMentorSystemPrompt(conv.subject, conv.languageMode, db);
    const llmResult = await callExternalLlm(systemPrompt, historyBefore, parsed.data.message, db);

    if (!llmResult.ok || !llmResult.reply) {
      // Do not fabricate fake AI responses. Return honest status & instructions.
      const httpStatus = !llmResult.configured
        ? 503
        : llmResult.errorKind === "rate_limit" || llmResult.errorKind === "quota"
          ? 429
          : llmResult.errorKind === "invalid_key"
            ? 401
            : 502;
      return NextResponse.json(
        {
          configured: llmResult.configured,
          provider: llmResult.provider,
          model: llmResult.model,
          usedFallback: llmResult.usedFallback ?? false,
          errorKind: llmResult.errorKind,
          error: llmResult.error || "Unable to reach AI provider.",
        },
        { status: httpStatus }
      );
    }

    conv.messages.push(
      { id: generateId("msg"), role: "user", content: parsed.data.message, createdAt: now },
      {
        id: generateId("msg"),
        role: "assistant",
        content: llmResult.reply,
        createdAt: new Date().toISOString(),
      }
    );
    conv.updatedAt = new Date().toISOString();
    await writeDatabase(db);

    return NextResponse.json({
      conversation: conv,
      provider: llmResult.provider,
      model: llmResult.model,
      usedFallback: llmResult.usedFallback ?? false,
      toolsUsed: llmResult.toolsUsed ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Mentor API error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing conversation id" }, { status: 400 });
    const db = await readDatabase();
    db.conversations = db.conversations.filter((c) => c.id !== id);
    await writeDatabase(db);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete conversation" },
      { status: 500 }
    );
  }
}
