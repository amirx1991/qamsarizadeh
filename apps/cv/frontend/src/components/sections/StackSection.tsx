"use client";

import { BentoCard } from "@/components/ui/BentoCard";
import { FadeIn } from "@/components/motion/FadeIn";
import type { SkillGroup } from "@/lib/types";
import Image from "next/image";

type StackSectionProps = {
  groups: SkillGroup[];
};

export function StackSection({ groups }: StackSectionProps) {
  return (
    <section id="stack" className="mt-6 md:mt-8">
      <FadeIn>
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          Stack
        </p>
      </FadeIn>
      <div className="grid gap-4 md:grid-cols-12 md:gap-5">
        <FadeIn className="md:col-span-4">
          <BentoCard className="relative h-full min-h-[280px] overflow-hidden p-0">
            <Image
              src="/images/stack-visual.jpg"
              alt="Abstract stack illustration"
              fill
              className="object-cover opacity-90"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            <div className="absolute bottom-0 p-6">
              <p className="font-display text-lg font-semibold">Ship with modern tools</p>
              <p className="mt-2 text-sm text-muted">
                From ORM to edge deploy — full lifecycle ownership.
              </p>
            </div>
          </BentoCard>
        </FadeIn>
        <div className="grid gap-4 sm:grid-cols-2 md:col-span-8 md:grid-cols-2 md:gap-5">
          {groups.map((group, index) => (
            <FadeIn key={group.name} delay={index * 0.04}>
              <BentoCard className="h-full">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  {group.name}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </BentoCard>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}