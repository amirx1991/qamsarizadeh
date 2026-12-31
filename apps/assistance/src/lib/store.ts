import { randomBytes } from "node:crypto";

import type { AssistanceRequest, CreateRequestInput } from "./types.ts";

const MAX_IN_MEMORY_ITEMS = 500;

export interface RequestRepository {
  create(input: CreateRequestInput): AssistanceRequest;
  getById(id: string): AssistanceRequest | null;
  list(): AssistanceRequest[];
  count(): number;
}

function generateRequestId(): string {
  const token = randomBytes(4).toString("hex").toUpperCase();
  return `AST-${token}`;
}

export function createInMemoryStore(): RequestRepository {
  const items = new Map<string, AssistanceRequest>();

  return {
    create(input: CreateRequestInput): AssistanceRequest {
      if (items.size >= MAX_IN_MEMORY_ITEMS) {
        const oldestKey = items.keys().next().value;
        if (oldestKey) items.delete(oldestKey);
      }

      const now = new Date().toISOString();
      const id = generateRequestId();
      const record: AssistanceRequest = {
        id,
        ...input,
        status: "received",
        createdAt: now,
        updatedAt: now,
      };
      items.set(id, record);
      return record;
    },

    getById(id: string): AssistanceRequest | null {
      return items.get(id.trim().toUpperCase()) ?? null;
    },

    list(): AssistanceRequest[] {
      return Array.from(items.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
    },

    count(): number {
      return items.size;
    },
  };
}

const globalStore = globalThis as unknown as {
  __assistanceStore?: RequestRepository;
};

export const requestStore: RequestRepository =
  globalStore.__assistanceStore ?? createInMemoryStore();

if (!globalStore.__assistanceStore) {
  globalStore.__assistanceStore = requestStore;
}
