import { NextRequest, NextResponse } from "next/server";
import { KOAN_KEYS } from "@/lib/i18n";

/**
 * 公案 API (Mock 版本)
 * POST /api/koan
 *
 * 接收用户输入，延迟 1 秒后返回固定的测试公案
 * 用于骨架阶段测试，暂不接入真实 LLM
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userInput } = body;

    // 验证输入
    if (!userInput || typeof userInput !== "string") {
      return NextResponse.json(
        { error: "userInput is required and must be a string" },
        { status: 400 }
      );
    }

    // 模拟 LLM 延迟（1 秒）
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 根据输入长度选择不同的公案 key（增加一些随机性）
    const index = userInput.length % KOAN_KEYS.length;
    const koanKey = KOAN_KEYS[index];

    // 返回响应
    return NextResponse.json({
      koanKey,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error("Koan API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
