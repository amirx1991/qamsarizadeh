import { NextResponse } from "next/server";

import { requestStore } from "@/lib/store";
import { isValidRequestId } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isValidRequestId(id)) {
    return NextResponse.json(
      { error: "Invalid request reference ID format." },
      { status: 400 }
    );
  }

  const record = requestStore.getById(id);
  if (!record) {
    return NextResponse.json(
      { error: "No assistance request found with that reference ID." },
      { status: 404 }
    );
  }

  // Return public status summary only (no email/PII leak).
  return NextResponse.json(
    {
      id: record.id,
      category: record.category,
      priority: record.priority,
      subject: record.subject,
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
