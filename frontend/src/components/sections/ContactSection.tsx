"use client";

import { BentoCard } from "@/components/ui/BentoCard";
import { FadeIn } from "@/components/motion/FadeIn";
import type { SiteProfile } from "@/lib/types";

type ContactSectionProps = {
  profile: SiteProfile;
};

export function ContactSection({ profile }: ContactSectionProps) {
  const items = [
    { label: "Email", href: `mailto:${profile.email}`, text: profile.email },
    profile.phone
      ? {
          label: "Phone",
          href: `tel:+98${profile.phone.replace(/^0/, "")}`,
          text: profile.phone,
        }
      : null,
    profile.site_url
      ? {
          label: "Website",
          href: profile.site_url,
          text: profile.site_url.replace(/^https?:\/\//, ""),
        }
      : null,
    profile.github_url
      ? { label: "GitHub", href: profile.github_url, text: "github.com/amirx1991" }
      : null,
    profile.linkedin_url
      ? { label: "LinkedIn", href: profile.linkedin_url, text: "Professional profile" }
      : null,
  ].filter(Boolean) as { label: string; href: string; text: string }[];

  return (
    <section id="contact" className="mt-6 pb-8 md:mt-8">
      <FadeIn>
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          Contact
        </p>
      </FadeIn>
      <div className="grid gap-4 md:grid-cols-12 md:gap-5">
        <FadeIn className="md:col-span-5">
          <BentoCard className="flex h-full flex-col justify-center">
            <h2 className="font-display text-3xl font-bold text-gradient">Let&apos;s build</h2>
            <p className="mt-4 text-muted">{profile.location}</p>
            <p className="mt-3 text-sm text-muted/90">
              Senior full‑stack roles, product engineering, and high‑stakes production systems.
            </p>
          </BentoCard>
        </FadeIn>
        <div className="grid gap-4 sm:grid-cols-2 md:col-span-7">
          {items.map((item, index) => (
            <FadeIn key={item.label} delay={index * 0.04}>
              <a href={item.href} className="block h-full">
                <BentoCard className="h-full transition hover:border-accent/40">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-accent">
                    {item.label}
                  </p>
                  <p className="mt-2 text-sm font-medium">{item.text}</p>
                </BentoCard>
              </a>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}