import type { ReactNode } from "react";

/** A white card with a thin border. Student cards have radius 16, instructor cards 20. */
export function Card({ side = "student", children }: { side?: "student" | "instructor"; children: ReactNode }) {
  return (
    <div className={`border border-border bg-surface ${side === "student" ? "rounded-card p-4" : "rounded-card-lg p-6"}`}>
      {children}
    </div>
  );
}
