import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
  baseURL: process.env.OPENAI_BASE_URL || undefined,
});

export function isLlmConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export const LLM_CONFIG = {
  model: process.env.LLM_MODEL || "gpt-4.1-mini",
  maxTokens: 500,
  temperature: 0.7,
} as const;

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
