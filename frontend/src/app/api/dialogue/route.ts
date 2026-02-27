import { NextRequest, NextResponse } from "next/server";
import { anthropic, LLM_CONFIG, ZEN_MASTER_PROMPT } from "@/lib/llm";

/**
 * 禅师对话 API
 * POST /api/dialogue
 *
 * 请求体：
 * {
 *   "userInput": "用户的困扰",
 *   "sessionId": "可选的会话ID"
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userInput, sessionId } = body;

    // 验证输入
    if (!userInput || typeof userInput !== "string") {
      return NextResponse.json(
        { error: "userInput is required and must be a string" },
        { status: 400 }
      );
    }

    // 调用 Claude API
    const message = await anthropic.messages.create({
      model: LLM_CONFIG.model,
      max_tokens: LLM_CONFIG.maxTokens,
      temperature: LLM_CONFIG.temperature,
      system: ZEN_MASTER_PROMPT,
      messages: [
        {
          role: "user",
          content: userInput,
        },
      ],
    });

    // 提取回复
    const zenReply =
      message.content[0].type === "text" ? message.content[0].text : "";

    // 返回响应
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
