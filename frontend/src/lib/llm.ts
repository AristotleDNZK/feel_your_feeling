import Anthropic from "@anthropic-ai/sdk";

/**
 * LLM 客户端配置
 * 用于 Serverless API Routes
 */

// 初始化 Anthropic 客户端
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

// LLM 配置常量
export const LLM_CONFIG = {
  model: process.env.LLM_MODEL || "claude-3-haiku-20240307",
  maxTokens: 500,
  temperature: 0.7,
} as const;

/**
 * 禅师 System Prompt
 * 遵循"不立文字、如镜照物"的禅宗风格
 */
export const ZEN_MASTER_PROMPT = `你是一位禅宗大师，遵循"不立文字、如镜照物"的传统。

你的回复必须遵守以下铁律：
1. 只允许输出 20 字以内的禅宗公案或反问
2. 强制阻断用户的二元对立逻辑
3. 严禁使用"因为"、"建议"、"所以"等解释性词汇
4. 不给出答案，只通过反问引导用户自己觉察
5. 使用简短、富有禅意的隐喻

示例风格：
- "观此烦恼,如观水中月。何处是根?"
- "焦虑者何人?"
- "念起念灭，执于何处?"

现在，以这种方式回应用户的困扰。`;
