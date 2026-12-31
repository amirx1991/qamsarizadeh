"use client";

import { useMemo, useState, type FormEvent } from "react";

import type {
  KnowledgeArticle,
  RequestCategory,
  RequestPriority,
} from "@/lib/types";
import { ThemeToggle } from "./ThemeToggle";

type Tab = "intake" | "track" | "guides";

interface CreatedSummary {
  id: string;
  status: string;
  category: string;
  priority: string;
  createdAt: string;
}

interface LookupResult {
  id: string;
  category: string;
  priority: string;
  subject: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const CATEGORIES: { value: RequestCategory; label: string }[] = [
  { value: "general", label: "General" },
  { value: "technical", label: "Technical" },
  { value: "consultation", label: "Consultation" },
  { value: "billing", label: "Billing" },
  { value: "security", label: "Security" },
];

const PRIORITIES: { value: RequestPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export function AssistancePortal({
  articles,
}: {
  articles: KnowledgeArticle[];
}) {
  const [activeTab, setActiveTab] = useState<Tab>("intake");

  // Intake state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<RequestCategory>("technical");
  const [priority, setPriority] = useState<RequestPriority>("normal");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<CreatedSummary | null>(null);

  // Tracker state
  const [lookupId, setLookupId] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);

  // Knowledge base state
  const [search, setSearch] = useState("");
  const [guideCategory, setGuideCategory] = useState<string>("all");

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory =
        guideCategory === "all" || article.category === guideCategory;
      const matchesQuery =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query) ||
        article.steps.some((step) => step.toLowerCase().includes(query));
      return matchesCategory && matchesQuery;
    });
  }, [articles, guideCategory, search]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});
    setCreated(null);

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          category,
          priority,
          subject,
          description,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmitError(data.error ?? "Unable to submit request.");
        setFieldErrors(data.fields ?? {});
        return;
      }
      setCreated(data as CreatedSummary);
      setLookupId(data.id);
      setName("");
      setEmail("");
      setSubject("");
      setDescription("");
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = lookupId.trim().toUpperCase();
    if (!cleaned) return;

    setLookingUp(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const response = await fetch(`/api/requests/${encodeURIComponent(cleaned)}`);
      const data = await response.json();
      if (!response.ok) {
        setLookupError(data.error ?? "Request not found.");
        return;
      }
      setLookupResult(data as LookupResult);
    } catch {
      setLookupError("Unable to reach status service. Please retry.");
    } finally {
      setLookingUp(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-sm font-bold text-accent">
              A
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight">
                Assistance Portal
              </p>
              <p className="text-xs text-muted">assistance.qamsarizadeh.ir</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Operational
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <section className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Independent Service Platform
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            How can we assist you today?
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Submit a structured technical or consultation request, track an
            existing reference ID, or browse guided troubleshooting playbooks.
          </p>
        </section>

        <div
          role="tablist"
          aria-label="Assistance workflows"
          className="mb-6 flex flex-wrap gap-2 border-b border-border pb-3"
        >
          {(
            [
              ["intake", "Submit Request"],
              ["track", "Track Status"],
              ["guides", "Guides & FAQ"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === id
                  ? "bg-accent text-[var(--accent-contrast)]"
                  : "border border-border bg-card text-muted hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === "intake" ? (
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold">New Assistance Request</h2>
            <p className="mt-1 text-sm text-muted">
              Do not include passwords, API keys, or sensitive production secrets.
            </p>

            {created ? (
              <div
                role="status"
                className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm"
              >
                <p className="font-semibold text-emerald-500">
                  Request submitted successfully
                </p>
                <p className="mt-1 text-muted">
                  Reference ID:{" "}
                  <code className="font-mono font-semibold text-foreground">
                    {created.id}
                  </code>{" "}
                  · Status: {created.status}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("track")}
                  className="mt-3 text-xs font-medium text-accent underline underline-offset-4"
                >
                  Track this request →
                </button>
              </div>
            ) : null}

            {submitError ? (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-400"
              >
                {submitError}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Full Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                  placeholder="Your name"
                />
                {fieldErrors.name ? (
                  <span className="text-xs text-rose-400">{fieldErrors.name}</span>
                ) : null}
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                  placeholder="you@example.com"
                />
                {fieldErrors.email ? (
                  <span className="text-xs text-rose-400">{fieldErrors.email}</span>
                ) : null}
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RequestCategory)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                >
                  {CATEGORIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Priority</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as RequestPriority)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                >
                  {PRIORITIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm sm:col-span-2">
                <span className="font-medium">Subject</span>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                  placeholder="Brief summary of your request"
                />
                {fieldErrors.subject ? (
                  <span className="text-xs text-rose-400">{fieldErrors.subject}</span>
                ) : null}
              </label>

              <label className="grid gap-1.5 text-sm sm:col-span-2">
                <span className="font-medium">Description</span>
                <textarea
                  required
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                  placeholder="Describe the context, expected behavior, and any relevant non-sensitive details..."
                />
                {fieldErrors.description ? (
                  <span className="text-xs text-rose-400">
                    {fieldErrors.description}
                  </span>
                ) : null}
              </label>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </section>
        ) : null}

        {activeTab === "track" ? (
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Track Request Status</h2>
            <p className="mt-1 text-sm text-muted">
              Enter your reference ID (for example, <code>AST-1A2B3C4D</code>).
            </p>
            <form onSubmit={handleLookup} className="mt-5 flex flex-wrap gap-3">
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="AST-XXXXXXXX"
                className="min-w-[220px] flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm uppercase outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={lookingUp}
                className="rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {lookingUp ? "Checking..." : "Check Status"}
              </button>
            </form>

            {lookupError ? (
              <p role="alert" className="mt-4 text-sm text-rose-400">
                {lookupError}
              </p>
            ) : null}

            {lookupResult ? (
              <div className="mt-5 rounded-xl border border-border bg-background p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="font-mono font-semibold text-accent">
                    {lookupResult.id}
                  </code>
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-medium capitalize text-accent">
                    {lookupResult.status.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-2 font-medium">{lookupResult.subject}</p>
                <p className="mt-1 text-xs text-muted">
                  Category: {lookupResult.category} · Priority:{" "}
                  {lookupResult.priority} · Updated:{" "}
                  {new Date(lookupResult.updatedAt).toLocaleString()}
                </p>
              </div>
            ) : null}
          </section>
        ) : null}

        {activeTab === "guides" ? (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search playbooks and FAQs..."
                className="min-w-[240px] flex-1 rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-accent"
              />
              <select
                value={guideCategory}
                onChange={(e) => setGuideCategory(e.target.value)}
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-accent"
              >
                <option value="all">All categories</option>
                {CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                    {article.category}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">{article.summary}</p>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted">
                    {article.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </article>
              ))}
              {filteredArticles.length === 0 ? (
                <p className="text-sm text-muted">
                  No guides matched your current search.
                </p>
              ) : null}
            </div>
          </section>
        ) : null}
      </main>

      <footer className="mt-12 border-t border-border py-6 text-center text-xs text-muted">
        Assistance Platform · Independent workload ·{" "}
        <a
          href="/api/health"
          className="underline underline-offset-4 hover:text-accent"
        >
          Health Endpoint
        </a>
      </footer>
    </div>
  );
}
