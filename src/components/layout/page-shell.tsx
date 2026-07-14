import type { ReactNode } from "react";

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-6 md:px-8 md:py-8">{children}</div>;
}
