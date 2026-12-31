import type { KnowledgeArticle } from "./types";

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: "getting-started",
    category: "general",
    title: "How to submit an effective assistance request",
    summary:
      "Provide clear context so issues can be triaged and resolved quickly on the first pass.",
    steps: [
      "Choose the closest category (technical, consultation, billing, security, or general).",
      "Select a realistic priority level based on user or production impact.",
      "Include exact steps, timestamps, or reference IDs without pasting secrets or passwords.",
      "Save your generated AST-XXXXXXXX reference ID to check status later.",
    ],
  },
  {
    id: "k8s-deployment",
    category: "technical",
    title: "Checking deployment and health probe status",
    summary:
      "Verify readiness, liveness, and ingress routing for services managed under qamsarizadeh.ir.",
    steps: [
      "Confirm pod readiness using kubectl get pods -n <namespace>.",
      "Check /api/health for assistance.qamsarizadeh.ir and /api/v1/health/ for the CV backend.",
      "Inspect Ingress TLS certificate readiness with kubectl get certificate -A.",
      "Include recent non-sensitive event logs in your assistance request if needed.",
    ],
  },
  {
    id: "architecture-review",
    category: "consultation",
    title: "Booking a technical architecture or code review",
    summary:
      "Guidelines for requesting reviews on Django, Next.js, Docker, CI/CD, or Kubernetes systems.",
    steps: [
      "Share your target scale, reliability requirements, and current stack.",
      "Specify whether you need a security audit, performance tuning, or migration plan.",
      "Include preferred time window and communication channel.",
    ],
  },
  {
    id: "security-disclosure",
    category: "security",
    title: "Reporting a security vulnerability",
    summary:
      "Responsible disclosure workflow for vulnerabilities or misconfigurations.",
    steps: [
      "Set category to Security and priority to High or Urgent.",
      "Never include live credentials, private keys, or real user data in the ticket body.",
      "Describe the affected endpoint, reproduction steps, and potential impact.",
    ],
  },
];
