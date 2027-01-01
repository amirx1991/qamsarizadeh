import { INTERNAL_ORIGIN } from "@/lib/api";

const API_URL = (
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000"
).replace(/\/$/, "");

function toInternalUrl(publicUrl: string): string {
  if (!INTERNAL_ORIGIN) return publicUrl;
  try {
    const url = new URL(publicUrl);
    return `${INTERNAL_ORIGIN}${url.pathname}${url.search}`;
  } catch {
    return publicUrl;
  }
}

export async function GET() {
  const metaRes = await fetch(`${API_URL}/api/v1/cv/`, { cache: "no-store" });
  if (!metaRes.ok) {
    return new Response("CV not found", { status: metaRes.status });
  }
  const meta = (await metaRes.json()) as { url: string; filename: string };
  const pdfRes = await fetch(toInternalUrl(meta.url), { cache: "no-store" });
  if (!pdfRes.ok) {
    return new Response("CV file missing", { status: 502 });
  }
  const buffer = await pdfRes.arrayBuffer();
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(buffer.byteLength),
      "Accept-Ranges": "bytes",
      "Content-Disposition": `inline; filename="${meta.filename}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}