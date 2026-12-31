import { NextResponse } from "next/server";

const startedAt = Date.now();

export function GET() {
  const storageMode = process.env.ASSISTANCE_API_UPSTREAM
    ? "external-api"
    : "memory";

  return NextResponse.json(
    {
      status: "ok",
      service: "assistance",
      version: process.env.APP_VERSION ?? "0.1.0",
      storage: storageMode,
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
