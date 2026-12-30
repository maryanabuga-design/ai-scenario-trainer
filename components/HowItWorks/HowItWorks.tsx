import { Info, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/Button/Button";

/** The round "i" in the header of Scenarios and Exams. */
export function InfoLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex size-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface hover:bg-surface-muted"
    >
      <Info aria-hidden size={20} strokeWidth={1.5} />
    </Link>
  );
}

/** A short explanation of a tab, opened from its header. */
export function HowItWorks({
  picture,
  title,
  text,
  back,
  children,
}: {
  picture: string;
  title: string;
  text: string;
  back: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <>
      <main className="flex flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6">
        <Link
          href={back.href}
          aria-label={back.label}
          className="flex size-11 items-center justify-center self-end rounded-control border border-border bg-surface hover:bg-surface-muted"
        >
          <X aria-hidden size={20} strokeWidth={1.5} />
        </Link>
        <div className="relative mt-2.5 h-60 overflow-hidden rounded-sheet">
          <Image src={picture} alt="" fill loading="eager" sizes="430px" className="object-cover" />
        </div>
        <h1 className="mt-6 text-title-1">{title}</h1>
        <p className="mt-2 mb-6 text-body text-text-secondary">{text}</p>
        {children}
      </main>
      <div className="px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        <ButtonLink href={back.href} wide>
          Got it
        </ButtonLink>
      </div>
    </>
  );
}
