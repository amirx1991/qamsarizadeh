import { NextResponse } from "next/server";

import { verifyBearerToken } from "@/lib/auth";
import { logEvent } from "@/lib/logger";
import { requestStore } from "@/lib/store";
import { validateCreateRequest } from "@/lib/validation";

export async function GET(request: Request) {
  const auth = verifyBearerToken(request.headers.get("authorization"));
  if (!auth.ok) {
    logEvent("warn", "operator_queue_denied", { status: auth.status });
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const items = requestStore.list();
  logEvent("info", "operator_queue_listed", { count: items.length });
  return NextResponse.json({ items, total: items.length }, { status: 200 });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const result = validateCreateRequest(payload);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Validation failed.", fields: result.errors },
      { status: 400 }
    );
  }

  const created = requestStore.create(result.data);
  logEvent("info", "request_created", {
    requestId: created.id,
    category: created.category,
    priority: created.priority,
  });

  return NextResponse.json(
    {
      id: created.id,
      status: created.status,
      category: created.category,
      priority: created.priority,
      createdAt: created.createdAt,
    },
    { status: 201 }
  );
}
