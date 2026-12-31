export type RequestCategory =
  | "general"
  | "technical"
  | "consultation"
  | "billing"
  | "security";

export type RequestPriority = "low" | "normal" | "high" | "urgent";

export type RequestStatus =
  | "received"
  | "in_review"
  | "waiting_user"
  | "resolved";

export interface AssistanceRequest {
  id: string;
  name: string;
  email: string;
  category: RequestCategory;
  priority: RequestPriority;
  subject: string;
  description: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestInput {
  name: string;
  email: string;
  category: RequestCategory;
  priority: RequestPriority;
  subject: string;
  description: string;
}

export interface KnowledgeArticle {
  id: string;
  category: RequestCategory;
  title: string;
  summary: string;
  steps: string[];
}
