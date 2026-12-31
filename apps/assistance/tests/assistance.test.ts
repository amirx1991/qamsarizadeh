import assert from "node:assert/strict";
import test from "node:test";

import { verifyBearerToken } from "../src/lib/auth.ts";
import { createInMemoryStore } from "../src/lib/store.ts";
import { isValidRequestId, validateCreateRequest } from "../src/lib/validation.ts";

test("validateCreateRequest accepts valid payload", () => {
  const result = validateCreateRequest({
    name: "Jane Doe",
    email: "Jane@Example.com",
    category: "technical",
    priority: "high",
    subject: "Ingress TLS renewal question",
    description: "Checking why staging certificate is still pending issuer validation.",
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.email, "jane@example.com");
    assert.equal(result.data.category, "technical");
  }
});

test("validateCreateRequest rejects invalid inputs", () => {
  const result = validateCreateRequest({
    name: "A",
    email: "not-an-email",
    category: "unknown",
    priority: "invalid",
    subject: "Hi",
    description: "Short",
  });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.name);
    assert.ok(result.errors.email);
    assert.ok(result.errors.category);
    assert.ok(result.errors.priority);
    assert.ok(result.errors.subject);
    assert.ok(result.errors.description);
  }
});

test("request store creates and retrieves requests by reference ID", () => {
  const store = createInMemoryStore();
  const created = store.create({
    name: "Test User",
    email: "user@example.com",
    category: "general",
    priority: "normal",
    subject: "Onboarding help",
    description: "Need guidance on accessing the portal workflows.",
  });

  assert.ok(isValidRequestId(created.id));
  assert.equal(store.count(), 1);
  assert.equal(store.getById(created.id.toLowerCase())?.subject, "Onboarding help");
  assert.equal(store.getById("AST-00000000"), null);
});

test("verifyBearerToken fails closed when token is unconfigured or invalid", () => {
  assert.equal(verifyBearerToken("Bearer secret", "").ok, false);
  const disabled = verifyBearerToken("Bearer secret", undefined);
  assert.equal(disabled.ok, false);
  if (!disabled.ok) assert.equal(disabled.status, 503);

  const wrong = verifyBearerToken("Bearer wrong", "expected-token");
  assert.equal(wrong.ok, false);
  if (!wrong.ok) assert.equal(wrong.status, 401);

  assert.deepEqual(verifyBearerToken("Bearer expected-token", "expected-token"), {
    ok: true,
  });
});
