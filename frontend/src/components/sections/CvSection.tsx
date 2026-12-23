"use client";

import { BentoCard } from "@/components/ui/BentoCard";
import { FadeIn } from "@/components/motion/FadeIn";
import type { CvDocument } from "@/lib/types";

type CvSectionProps = {
  cv: CvDocument | null;
};

export function CvSection({ cv }: CvSectionProps) {
  return (
    <section id="cv" className="mt-6 md:mt-8">
      <FadeIn>
        <BentoCard>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">CV</p>
              <h2 className="mt-2 font-display text-2xl font-semibold">Download or preview</h2>
            </div>
            {cv ? (
              <div className="flex flex-wrap gap-3">
                <a
                  href="/cv-file"
                  download={cv.filename}
                  className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
                >
                  Download PDF
                </a>
                <a
                  href="/cv-file"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/15 px-5 py-2.5 text-sm"
                >
                  Open file
                </a>
              </div>
            ) : null}
          </div>

          {cv ? (
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
              <iframe
                title="CV preview"
                src="/cv-file"
                className="h-[min(75vh,820px)] w-full"
              />
            </div>
          ) : (
            <p className="mt-6 text-muted">Upload a PDF in Django admin to enable the viewer.</p>
          )}
        </BentoCard>
      </FadeIn>
    </section>
  );
}