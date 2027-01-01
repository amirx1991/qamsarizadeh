import type { SiteProfile } from "./types";
import { yearsOfExperience } from "./experience";

const years = yearsOfExperience();

/** Used when the Django API is unreachable during local dev or build. */
export const FALLBACK_PROFILE: SiteProfile = {
  name: "Amirhossein Qamsarizadeh",
  title: "Senior Full-Stack Engineer",
  tagline: `${years}+ years · Django and React.js · Python`,
  bio: "Portfolio API unreachable — start the Django backend on port 8000.",
  location: "Tehran, Iran",
  email: "a.qamsari@gmail.com",
  phone: "",
  site_url: "http://qamsarizadeh.ir",
  github_url: "https://github.com/amirx1991",
  linkedin_url: "https://www.linkedin.com/in/amirhossein-qamsarizadeh/",
  years_experience: years,
  portrait_url: null,
  highlights: [
    { label: "Patients on platform", value: "50k+", sort_order: 0 },
    { label: "Dental chatbot inquiries", value: "1,500+", sort_order: 1 },
    { label: "Production platform", value: "Kubernetes", sort_order: 2 },
  ],
  skill_groups: [],
};