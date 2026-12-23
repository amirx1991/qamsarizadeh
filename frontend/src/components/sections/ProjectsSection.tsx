"use client";

import { BentoCard } from "@/components/ui/BentoCard";
import { FadeIn } from "@/components/motion/FadeIn";
import type { FeaturedProject, GitHubRepository } from "@/lib/types";

type ProjectsSectionProps = {
  featured: FeaturedProject[];
  github: GitHubRepository[];
};

export function ProjectsSection({ featured, github }: ProjectsSectionProps) {
  const pinned = github.filter((r) => r.pinned);
  const repos = pinned.length > 0 ? pinned : github.slice(0, 6);

  return (
    <section id="projects" className="mt-6 md:mt-8">
      <FadeIn>
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          Selected work
        </p>
      </FadeIn>

      <div className="grid auto-rows-fr gap-4 md:grid-cols-6 md:gap-5">
        {featured.map((project, index) => {
          const span =
            index === 0
              ? "md:col-span-4 md:row-span-2"
              : index === 1
                ? "md:col-span-2"
                : "md:col-span-3";
          return (
            <FadeIn key={project.title} delay={index * 0.06} className={span}>
              <BentoCard className="group relative flex h-full min-h-[200px] flex-col overflow-hidden">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/10 blur-3xl transition group-hover:bg-accent/20" />
                <div className="relative flex items-start justify-between gap-4">
                  <h3 className="font-display text-xl font-semibold md:text-2xl">
                    {project.title}
                  </h3>
                  <span className="shrink-0 font-mono text-xs text-muted">{project.year}</span>
                </div>
                {project.subtitle ? (
                  <p className="relative mt-2 text-xs font-medium uppercase tracking-widest text-accent-secondary">
                    {project.subtitle}
                  </p>
                ) : null}
                <div className="relative mt-4 flex flex-wrap gap-2">
                  {project.stack_tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-1 font-mono text-[10px] text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <ul className="relative mt-5 space-y-2 text-sm text-muted">
                  {project.description_bullets.map((line) => (
                    <li key={line.slice(0, 40)} className="leading-relaxed">
                      {line}
                    </li>
                  ))}
                </ul>
              </BentoCard>
            </FadeIn>
          );
        })}
      </div>

      {repos.length > 0 ? (
        <div className="mt-8">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
            Open source
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((repo, index) => (
              <FadeIn key={repo.full_name} delay={index * 0.04}>
                <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                  <BentoCard className="h-full transition hover:border-accent/30 hover:shadow-glow">
                    <p className="font-mono text-sm font-medium">{repo.name}</p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                      {repo.description || "Public repository"}
                    </p>
                    <div className="mt-4 flex gap-4 font-mono text-[11px] text-muted">
                      {repo.language ? <span>{repo.language}</span> : null}
                      <span>★ {repo.stargazers_count}</span>
                    </div>
                  </BentoCard>
                </a>
              </FadeIn>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}