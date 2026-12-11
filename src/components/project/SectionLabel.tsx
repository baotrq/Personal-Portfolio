import type { ReactNode } from "react";

/** The site's mono uppercase label + rule, sized for project pages. */
export default function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <span className="font-mono text-[0.7rem] tracking-[0.16em] uppercase text-white/30 whitespace-nowrap">{children}</span>
      <div className="h-px flex-1 bg-white/[0.06]" />
    </div>
  );
}
