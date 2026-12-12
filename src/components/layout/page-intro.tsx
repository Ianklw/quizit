import type { ReactNode } from "react";

export function PageIntro({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-3xl font-bold md:text-4xl">{title}</h1>
      {children ? <p className="mt-3 max-w-prose text-ink-muted">{children}</p> : null}
    </div>
  );
}
