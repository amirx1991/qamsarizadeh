import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");

test("health route handler exists and returns cv-frontend status", () => {
  const healthFile = path.join(root, "src/app/api/health/route.ts");
  assert.ok(existsSync(healthFile), "missing src/app/api/health/route.ts");
  const content = readFileSync(healthFile, "utf8");
  assert.match(content, /cv-frontend/);
  assert.match(content, /status:\s*"ok"/);
});

test("next.config.ts defines standalone output and security headers", () => {
  const configFile = path.join(root, "next.config.ts");
  const content = readFileSync(configFile, "utf8");
  assert.match(content, /output:\s*"standalone"/);
  assert.match(content, /X-Content-Type-Options/);
  assert.match(content, /Referrer-Policy/);
});

test("SEO routes robots.ts and sitemap.ts exist", () => {
  assert.ok(existsSync(path.join(root, "src/app/robots.ts")));
  assert.ok(existsSync(path.join(root, "src/app/sitemap.ts")));
});
