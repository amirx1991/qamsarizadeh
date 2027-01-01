import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV = [
  { href: "#about", label: "About" },
  { href: "#journey", label: "Journey" },
  { href: "#projects", label: "Work" },
  { href: "#certifications", label: "Certs" },
  { href: "#stack", label: "Stack" },
  { href: "#cv", label: "CV" },
  { href: "#contact", label: "Contact" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-full overflow-x-clip bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 -z-20">
        <Image
          src="/images/hero-ambient.jpg"
          alt=""
          fill
          priority
          className="object-cover opacity-35"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-background/75" />
      </div>
      <div className="pointer-events-none fixed inset-0 -z-10 bg-grid opacity-30" aria-hidden />
      <div className="pointer-events-none fixed inset-0 -z-10 bg-gradient-radial" aria-hidden />

      <header className="sticky top-0 z-50 border-b border-white/5 bg-glass backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">
          <Link
            href="#hero"
            className="font-display text-sm font-bold tracking-[0.18em] text-gradient"
          >
            QAMSARIZADEH
          </Link>
          <nav className="flex flex-1 flex-wrap items-center justify-end gap-x-4 gap-y-2 text-[10px] font-medium uppercase tracking-wider text-muted sm:gap-x-6 sm:text-xs">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap transition-colors hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 pb-20 md:px-8">{children}</main>
    </div>
  );
}