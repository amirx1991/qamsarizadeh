import { timingSafeEqual } from "node:crypto";

export type AuthCheckResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; message: string };

export function verifyBearerToken(
  authorizationHeader: string | null,
  configuredToken: string | undefined = process.env.ASSISTANCE_ADMIN_TOKEN
): AuthCheckResult {
  const expected = (configuredToken ?? "").trim();
  if (!expected) {
    return {
      ok: false,
      status: 503,
      message: "Operator queue endpoint is disabled (ASSISTANCE_ADMIN_TOKEN is not configured).",
    };
  }

  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return {
      ok: false,
      status: 401,
      message: "Missing or malformed Authorization Bearer token.",
    };
  }

  const provided = authorizationHeader.slice("Bearer ".length).trim();
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (
    expectedBuf.length !== providedBuf.length ||
    !timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return {
      ok: false,
      status: 401,
      message: "Invalid bearer token.",
    };
  }

  return { ok: true };
}
