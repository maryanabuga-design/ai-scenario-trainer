import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/** The label says where it goes, for example "Back to the lesson". */
export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex size-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-text hover:bg-surface-muted"
    >
      <ArrowLeft aria-hidden size={20} strokeWidth={1.5} />
    </Link>
  );
}
