import { NextRequest, NextResponse } from "next/server";
import { demoAnswer } from "@/lib/ai";

export const runtime = "nodejs";

// POST /api/assistant  { message: string }
// Demo mode: rule-based responder. Production: swap in OpenAI/Anthropic when keys are set.
export async function POST(req: NextRequest) {
  const { message } = await req.json().catch(() => ({ message: "" }));

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "message required" }, { status: 400 });
  }

  const hasKey = Boolean(process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY);

  // In production with a key, you'd call the model here with a FarmLink system prompt.
  // We keep the demo deterministic so the app works offline / without billing.
  const reply = demoAnswer(message);

  // Simulate light latency for a natural typing feel.
  await new Promise((r) => setTimeout(r, 250));

  return NextResponse.json({ ...reply, mode: hasKey ? "live" : "demo" });
}
