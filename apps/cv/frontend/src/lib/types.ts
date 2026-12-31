export type HighlightStat = {
  label: string;
  value: string;
  sort_order: number;
};

export type SkillGroup = {
  name: string;
  skills: string[];
  sort_order: number;
};

export type SiteProfile = {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  site_url: string;
  github_url: string;
  linkedin_url: string;
  years_experience: number;
  jalali_year?: number;
  portrait_url: string | null;
  highlights: HighlightStat[];
  skill_groups: SkillGroup[];
};

export type JourneyEntry = {
  kind: "experience" | "education";
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  role: string;
  company: string;
  location: string;
  summary: string;
  bullets: string[];
  sort_order: number;
};

export type FeaturedProject = {
  title: string;
  year: number;
  subtitle: string;
  stack: string;
  stack_tags: string[];
  description_bullets: string[];
  github_repo_slug: string;
  sort_order: number;
};

export type GitHubRepository = {
  name: string;
  full_name: string;
  description: string;
  html_url: string;
  language: string;
  stargazers_count: number;
  fork: boolean;
  archived: boolean;
  pinned: boolean;
  last_synced: string;
};

export type CvDocument = {
  url: string;
  filename: string;
  uploaded_at: string;
};

export type Certification = {
  name: string;
  issuer: string;
  issued_date: string | null;
  expiry_date: string | null;
  credential_id: string;
  credential_url: string;
  sort_order: number;
};