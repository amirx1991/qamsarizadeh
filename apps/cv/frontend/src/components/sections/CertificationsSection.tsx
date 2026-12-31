import { BentoCard } from "@/components/ui/BentoCard";
import type { Certification } from "@/lib/types";

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
  });
}

export function CertificationsSection({
  certifications,
}: {
  certifications: Certification[];
}) {
  if (certifications.length === 0) {
    return null;
  }

  return (
    <section id="certifications" className="scroll-mt-24 py-12">
      <div className="mb-8 flex flex-col gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
          Credentials
        </span>
        <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Certifications
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {certifications.map((cert) => {
          const issued = formatDate(cert.issued_date);
          const expiry = formatDate(cert.expiry_date);
          return (
            <BentoCard key={`${cert.name}-${cert.credential_id || cert.issuer}`}>
              <div className="flex h-full flex-col justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-accent">
                    {cert.issuer}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-foreground">
                    {cert.name}
                  </h3>
                  {issued ? (
                    <p className="mt-2 text-xs text-muted">
                      Issued {issued}
                      {expiry ? ` · Expires ${expiry}` : ""}
                    </p>
                  ) : null}
                  {cert.credential_id ? (
                    <p className="mt-1 font-mono text-[11px] text-muted">
                      ID: {cert.credential_id}
                    </p>
                  ) : null}
                </div>
                {cert.credential_url ? (
                  <a
                    href={cert.credential_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-fit items-center gap-1 text-xs font-medium text-accent transition-opacity hover:opacity-80"
                  >
                    Verify credential →
                  </a>
                ) : null}
              </div>
            </BentoCard>
          );
        })}
      </div>
    </section>
  );
}
