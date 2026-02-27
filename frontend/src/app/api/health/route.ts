import { NextResponse } from "next/server";

/**
 * 健康检查 API
 * GET /api/health
 */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "栖心 (The Inner Anchor)",
  });
}
