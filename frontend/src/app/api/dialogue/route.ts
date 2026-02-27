import { NextRequest, NextResponse } from "next/server";
import { isLlmConfigured, LLM_CONFIG, openai, ZEN_MASTER_PROMPT } from "@/lib/llm";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userInput, sessionId } = body;

    if (!userInput || typeof userInput !== "string") {
      return NextResponse.json(
        { error: "userInput is required and must be a string" },
        { status: 400 }
      );
    }

    if (!isLlmConfigured()) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: LLM_CONFIG.model,
      temperature: LLM_CONFIG.temperature,
      max_tokens: LLM_CONFIG.maxTokens,
      messages: [
        {
          role: "system",
          content: ZEN_MASTER_PROMPT,
        },
        {
          role: "user",
          content: userInput,
        },
      ],
    });

    const zenReply = completion.choices[0]?.message?.content?.trim() || "";

    return NextResponse.json({
      zenReply,
      sessionId: sessionId || crypto.randomUUID(),
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error("Dialogue API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
