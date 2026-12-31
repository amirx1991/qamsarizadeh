import type { ReactNode } from "react";

type BentoCardProps = {
  children: ReactNode;
  className?: string;
  id?: string;
};

export function BentoCard({ children, className = "", id }: BentoCardProps) {
  return (
    <div
      id={id}
      className={`glass-card rounded-3xl p-6 md:p-8 ${className}`}
    >
      {children}
    </div>
  );
}