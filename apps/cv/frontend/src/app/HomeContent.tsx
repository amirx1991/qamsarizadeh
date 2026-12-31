import { connection } from "next/server";

import { SiteShell } from "@/components/layout/SiteShell";
import { AboutSection } from "@/components/sections/AboutSection";
import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { CvSection } from "@/components/sections/CvSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { JourneySection } from "@/components/sections/JourneySection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { StackSection } from "@/components/sections/StackSection";
import {
  getCertifications,
  getCv,
  getGitHubRepos,
  getJourney,
  getProfile,
  getProjects,
} from "@/lib/api";
import { FALLBACK_PROFILE } from "@/lib/fallback";
import type {
  Certification,
  CvDocument,
  FeaturedProject,
  GitHubRepository,
  JourneyEntry,
  SiteProfile,
} from "@/lib/types";

async function loadPortfolio(): Promise<{
  profile: SiteProfile;
  journey: JourneyEntry[];
  projects: FeaturedProject[];
  certifications: Certification[];
  github: GitHubRepository[];
  cv: CvDocument | null;
  apiOnline: boolean;
}> {
  try {
    const [profile, journey, projects, certifications, github, cv] =
      await Promise.all([
        getProfile(),
        getJourney(),
        getProjects(),
        getCertifications(),
        getGitHubRepos(),
        getCv(),
      ]);
    return {
      profile,
      journey,
      projects: projects.featured,
      certifications,
      github,
      cv,
      apiOnline: true,
    };
  } catch {
    return {
      profile: FALLBACK_PROFILE,
      journey: [],
      projects: [],
      certifications: [],
      github: [],
      cv: null,
      apiOnline: false,
    };
  }
}

export async function HomeContent() {
  // Render the static shell (fun loading screen) instantly, then stream real data.
  await connection();
  const {
    profile,
    journey,
    projects,
    certifications,
    github,
    cv,
    apiOnline,
  } = await loadPortfolio();

  return (
    <SiteShell>
      {!apiOnline ? (
        <div
          className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
          role="status"
        >
          Cannot reach the portfolio API. Start Django on port{" "}
          <code className="font-mono text-amber-50">8000</code> and refresh.
        </div>
      ) : null}
      <HeroSection profile={profile} />
      <AboutSection bio={profile.bio} />
      <JourneySection entries={journey} />
      <ProjectsSection featured={projects} github={github} />
      <CertificationsSection certifications={certifications} />
      <StackSection groups={profile.skill_groups} />
      <CvSection cv={cv} />
      <ContactSection profile={profile} />
    </SiteShell>
  );
}
