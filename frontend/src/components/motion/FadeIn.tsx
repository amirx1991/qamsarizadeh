import type { ReactNode } from "react";

type FadeInProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

/** Plain wrapper — avoids Framer opacity/transform bugs in embedded browsers. */
export function FadeIn({ children, className }: FadeInProps) {
  return <div className={className}>{children}</div>;
}