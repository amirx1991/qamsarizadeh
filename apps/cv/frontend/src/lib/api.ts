import type {
  Certification,
  CvDocument,
  FeaturedProject,
  GitHubRepository,
  JourneyEntry,
  SiteProfile,
} from "./types";

const API_BASE = (
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000"
).replace(/\/$/, "");

/** Server-to-server origin used to fetch media (e.g. http://nginx in Docker). */
export const INTERNAL_ORIGIN = process.env.INTERNAL_ORIGIN?.replace(/\/$/, "") ?? "";

export const REVALIDATE_SECONDS = 300;

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) {
    throw new Error(`API ${path} failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export function getProfile(): Promise<SiteProfile> {
  return fetchJson<SiteProfile>("/api/v1/profile/");
}

export function getJourney(): Promise<JourneyEntry[]> {
  return fetchJson<JourneyEntry[]>("/api/v1/journey/");
}

export function getProjects(): Promise<{ featured: FeaturedProject[] }> {
  return fetchJson<{ featured: FeaturedProject[] }>("/api/v1/projects/");
}

export function getGitHubRepos(): Promise<GitHubRepository[]> {
  return fetchJson<GitHubRepository[]>("/api/v1/github/");
}

export async function getCertifications(): Promise<Certification[]> {
  try {
    return await fetchJson<Certification[]>("/api/v1/certifications/");
  } catch {
    return [];
  }
}

export async function getCv(): Promise<CvDocument | null> {
  const response = await fetch(`${API_BASE}/api/v1/cv/`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`API /api/v1/cv/ failed: ${response.status}`);
  return response.json() as Promise<CvDocument>;
}

export { API_BASE };