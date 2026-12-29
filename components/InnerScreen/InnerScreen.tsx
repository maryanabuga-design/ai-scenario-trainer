import type { ReactNode } from "react";
import { BackButton } from "@/components/BackButton/BackButton";

/** A screen with a back button and its title in the middle of the top line. */
export function InnerScreen({ back, title, children }: { back: { href: string; label: string }; title: string; children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8">
      <div className="relative flex min-h-11 items-center">
        <BackButton {...back} />
        <h1 className="pointer-events-none absolute inset-x-15 text-center text-body font-semibold">{title}</h1>
      </div>
      {children}
    </main>
  );
}
