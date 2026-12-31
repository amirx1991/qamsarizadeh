"use client";

import { BentoCard } from "@/components/ui/BentoCard";
import { FadeIn } from "@/components/motion/FadeIn";
import type { JourneyEntry } from "@/lib/types";

function formatRange(entry: JourneyEntry): string {
  const start = entry.start_date.slice(0, 4);
  const end = entry.end_date ? entry.end_date.slice(0, 4) : "Present";
  return `${start} — ${end}`;
}

type JourneySectionProps = {
  entries: JourneyEntry[];
};

export function JourneySection({ entries }: JourneySectionProps) {
  const experience = entries.filter((e) => e.kind === "experience");
  const education = entries.filter((e) => e.kind === "education");

  return (
    <section id="journey" className="mt-6 md:mt-8">
      <FadeIn>
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          Experience
        </p>
      </FadeIn>
      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {experience.map((entry, index) => (
          <FadeIn
            key={`${entry.role}-${entry.start_date}`}
            delay={index * 0.05}
            className={index === 0 ? "md:col-span-2" : ""}
          >
            <BentoCard className="h-full">
              <DateBadge entry={entry} />
              <h3 className="mt-4 font-display text-xl font-semibold md:text-2xl">
                {entry.role}
              </h3>
              <p className="mt-2 text-sm text-accent">
                {[entry.company, entry.location].filter(Boolean).join(" · ")}
              </p>
              {entry.summary ? (
                <p className="mt-4 text-sm leading-relaxed text-muted">{entry.summary}</p>
              ) : null}
              {entry.bullets.length > 0 ? (
                <ul className="mt-4 grid gap-2 text-sm text-muted/95 md:grid-cols-2">
                  {entry.bullets.map((bullet) => (
                    <li
                      key={bullet.slice(0, 40)}
                      className="flex gap-2 rounded-xl border border-white/5 bg-black/20 px-3 py-2"
                    >
                      <span className="text-accent">▸</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </BentoCard>
          </FadeIn>
        ))}
      </div>

      {education.length > 0 ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {education.map((entry) => (
            <FadeIn key={entry.role}>
              <BentoCard>
                <p className="font-mono text-xs uppercase tracking-widest text-muted">
                  Education · {formatRange(entry)}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold">{entry.role}</h3>
                <p className="mt-2 text-sm text-muted">{entry.location}</p>
                {entry.bullets.map((b) => (
                  <p key={b.slice(0, 30)} className="mt-3 text-sm text-muted/95">
                    {b}
                  </p>
                ))}
              </BentoCard>
            </FadeIn>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function DateBadge({ entry }: { entry: JourneyEntry }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">
      {formatRange(entry)}
      {entry.is_current ? " · Now" : ""}
    </span>
  );
}