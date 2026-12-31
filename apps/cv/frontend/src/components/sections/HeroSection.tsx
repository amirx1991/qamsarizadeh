"use client";

import { BentoCard } from "@/components/ui/BentoCard";
import { FadeIn } from "@/components/motion/FadeIn";
import type { SiteProfile } from "@/lib/types";
import Image from "next/image";

type HeroSectionProps = {
  profile: SiteProfile;
};

function portraitSrc(profile: SiteProfile) {
  return profile.portrait_url ?? "/images/portrait.jpg";
}

export function HeroSection({ profile }: HeroSectionProps) {
  return (
    <section id="hero" className="grid gap-4 pt-10 md:grid-cols-12 md:gap-5 md:pt-14">
      <FadeIn className="md:col-span-7 lg:col-span-8">
        <BentoCard className="relative flex min-h-[340px] flex-col justify-between overflow-hidden p-0 md:min-h-[400px]">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-accent-secondary/15" />
          <div className="relative flex flex-1 flex-col gap-6 p-6 sm:flex-row sm:items-center sm:gap-8 md:p-8">
            <div className="relative mx-auto h-36 w-36 shrink-0 overflow-hidden rounded-2xl border border-white/15 shadow-glow sm:mx-0 md:h-44 md:w-44">
              <Image
                src={portraitSrc(profile)}
                alt={profile.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 144px, 176px"
                unoptimized={!profile.portrait_url?.startsWith("/")}
                priority
              />
            </div>
            <div className="min-w-0 flex-1 space-y-4 text-center sm:text-left">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
                Available for senior product work
              </p>
              <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl">
                <span className="text-gradient">{profile.name}</span>
              </h1>
              <p className="text-lg text-foreground/90 md:text-xl">{profile.title}</p>
              <p className="text-sm leading-relaxed text-muted md:text-base">
                {profile.tagline}
              </p>
            </div>
          </div>
          <div className="relative flex flex-wrap justify-center gap-3 border-t border-white/5 p-6 pt-4 sm:justify-start md:p-8">
            <a
              href="#cv"
              className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground shadow-glow transition hover:brightness-110"
            >
              View CV
            </a>
            <a
              href="#projects"
              className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
            >
              See work
            </a>
            <a
              href="#contact"
              className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-foreground transition hover:border-accent-secondary hover:text-accent-secondary"
            >
              Get in touch
            </a>
          </div>
        </BentoCard>
      </FadeIn>

      <div className="grid gap-4 md:col-span-5 md:grid-rows-[auto_1fr] lg:col-span-4">
        <FadeIn>
          <BentoCard className="flex flex-col items-center justify-center py-8 text-center shadow-glow-violet">
            <p className="font-display text-7xl font-bold tabular-nums text-gradient md:text-8xl">
              {profile.years_experience}
            </p>
            <p className="mt-2 font-mono text-xs uppercase tracking-[0.25em] text-muted">
              Years in production
            </p>
            <p className="mt-3 max-w-[240px] text-sm text-muted">
              Django · React · Kubernetes · healthcare & trading systems
            </p>
          </BentoCard>
        </FadeIn>

        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {profile.highlights.map((stat) => (
            <FadeIn key={stat.label}>
              <BentoCard className="flex min-h-[100px] flex-col items-center justify-center px-2 py-4 text-center">
                <p className="font-display text-xl font-bold text-gradient md:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-[10px] leading-snug text-muted md:text-xs">
                  {stat.label}
                </p>
              </BentoCard>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}