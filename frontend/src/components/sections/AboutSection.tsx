"use client";

import { BentoCard } from "@/components/ui/BentoCard";
import { FadeIn } from "@/components/motion/FadeIn";

type AboutSectionProps = {
  bio: string;
};

export function AboutSection({ bio }: AboutSectionProps) {
  return (
    <section className="mt-6 md:mt-8">
      <FadeIn>
        <BentoCard id="about">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Profile</p>
          <h2 className="mt-3 font-display text-2xl font-semibold md:text-3xl">
            Engineering products end‑to‑end
          </h2>
          <p className="mt-6 max-w-4xl text-base leading-relaxed text-muted md:text-lg">
            {bio}
          </p>
        </BentoCard>
      </FadeIn>
    </section>
  );
}