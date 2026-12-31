import { NextResponse } from "next/server";
import { testGeminiConnection } from "@/lib/llm";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await testGeminiConnection();
    const httpStatus = result.ok
      ? 200
      : !result.configured
        ? 503
        : result.errorKind === "rate_limit" || result.errorKind === "quota"
          ? 429
          : result.errorKind === "invalid_key"
            ? 401
            : 502;

    return NextResponse.json(result, { status: httpStatus });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        provider: "gemini",
        message: err instanceof Error ? err.message : "Failed to test Gemini connection.",
      },
      { status: 500 }
    );
  }
}
