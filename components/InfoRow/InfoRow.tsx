import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { IconTile } from "@/components/IconTile/IconTile";
import { RowChevron, TileRow } from "@/components/TileRow/TileRow";

type Info = { icon: LucideIcon; title: string; text: string };

/** An icon, a title and one line, inside a card. */
export function InfoRow({ icon, title, text }: Info) {
  return (
    <div className="flex items-start gap-3">
      <IconTile icon={icon} />
      <div className="flex min-h-10 flex-col justify-center gap-0.5">
        <p className="text-body font-semibold">{title}</p>
        <p className="text-caption text-text-subtle">{text}</p>
      </div>
    </div>
  );
}

/** The same on a grey background: something good to know. With `href` it opens another screen. */
export function Note({ icon, title, text, href }: Info & { href?: string }) {
  const look = "flex items-start gap-3 rounded-card bg-track px-3.5 py-3";
  const content = (
    <>
      <TileRow tile={<IconTile icon={icon} tone="white" />} height={40} end={href && <RowChevron />}>
        <span className="text-body font-semibold">{title}</span>
        <span className="text-caption text-text-secondary">{text}</span>
      </TileRow>
    </>
  );
  return href ? (
    <Link href={href} className={`${look} hover:bg-fill-secondary`}>
      {content}
    </Link>
  ) : (
    <div className={look}>{content}</div>
  );
}

/** One line of a list on the page background that explains the rules. */
export function Point({ icon, title, text }: Info) {
  return (
    <li className="flex items-start gap-3">
      <IconTile icon={icon} size={36} tone="white" />
      <div className="flex flex-col gap-0.5">
        <p className="text-body font-semibold">{title}</p>
        <p className="text-body-sm text-text-secondary">{text}</p>
      </div>
    </li>
  );
}
