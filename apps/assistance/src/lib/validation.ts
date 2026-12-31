import type {
  CreateRequestInput,
  RequestCategory,
  RequestPriority,
} from "./types.ts";

export const ALLOWED_CATEGORIES: readonly RequestCategory[] = [
  "general",
  "technical",
  "consultation",
  "billing",
  "security",
];

export const ALLOWED_PRIORITIES: readonly RequestPriority[] = [
  "low",
  "normal",
  "high",
  "urgent",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REQUEST_ID_PATTERN = /^AST-[A-Z0-9]{6,12}$/;

export type ValidationResult =
  | { ok: true; data: CreateRequestInput }
  | { ok: false; errors: Record<string, string> };

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isValidRequestId(id: string): boolean {
  return REQUEST_ID_PATTERN.test(id.trim().toUpperCase());
}

export function validateCreateRequest(payload: unknown): ValidationResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, errors: { body: "Request body must be a JSON object." } };
  }

  const raw = payload as Record<string, unknown>;
  const name = asTrimmedString(raw.name);
  const email = asTrimmedString(raw.email).toLowerCase();
  const category = asTrimmedString(raw.category) as RequestCategory;
  const priority = asTrimmedString(raw.priority || "normal") as RequestPriority;
  const subject = asTrimmedString(raw.subject);
  const description = asTrimmedString(raw.description);

  const errors: Record<string, string> = {};

  if (name.length < 2 || name.length > 120) {
    errors.name = "Name must be between 2 and 120 characters.";
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = "Please provide a valid email address.";
  }
  if (!ALLOWED_CATEGORIES.includes(category)) {
    errors.category = `Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}.`;
  }
  if (!ALLOWED_PRIORITIES.includes(priority)) {
    errors.priority = `Priority must be one of: ${ALLOWED_PRIORITIES.join(", ")}.`;
  }
  if (subject.length < 4 || subject.length > 160) {
    errors.subject = "Subject must be between 4 and 160 characters.";
  }
  if (description.length < 10 || description.length > 4000) {
    errors.description = "Description must be between 10 and 4000 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: { name, email, category, priority, subject, description },
  };
}
