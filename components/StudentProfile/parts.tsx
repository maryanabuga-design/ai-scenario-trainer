import { ArrowLeft, ChevronRight, CircleX, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, type ReactNode } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import { StatusChip } from "@/components/StatusChip/StatusChip";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="-my-3 flex min-h-11 items-center gap-2 self-start text-body-sm font-medium hover:underline">
      <ArrowLeft aria-hidden size={16} strokeWidth={1.75} />
      {children}
    </Link>
  );
}

export const cardLook = "rounded-card-lg border border-border bg-surface p-6";

export function ProfileCard({ icon, title, text, aside, children }: { icon: LucideIcon; title: string; text?: string; aside?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    // the last row of a table has its own space below
    <section aria-labelledby={id} className={`${cardLook} flex flex-col gap-3 [&>table:last-child]:-mb-4`}>
      <div className="flex items-start gap-3 has-[button]:py-1">
        <IconTile icon={icon} size={36} />
        <h2 id={id} className="py-[calc((2.25rem-1lh)/2)] text-title-3">
          {title}
        </h2>
        {aside && <div className="ml-auto flex h-9 items-center">{aside}</div>}
      </div>
      {text && <p className="text-caption text-text-muted">{text}</p>}
      {children}
    </section>
  );
}

export function BigFact({ label, value, text }: { label: string; value: string; text: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-micro font-normal text-text-subtle">{label}</dt>
      <dd className="flex flex-col gap-0.5">
        <span className="text-title-3">{value}</span>
        <span className="text-micro font-normal text-text-muted">{text}</span>
      </dd>
    </div>
  );
}

export function NotPassed() {
  return (
    <StatusChip level="warning" icon={CircleX}>
      Not passed
    </StatusChip>
  );
}

/** A small table. `label` says what is in it, `heads` are the column titles. The columns in `quiet` have a title only for screen readers. */
export function SmallTable({ label, heads, widths, right = [], quiet = [], children }: { label: string; heads: string[]; widths: string[]; right?: number[]; quiet?: number[]; children: ReactNode }) {
  return (
    <table className="w-full table-fixed border-collapse">
      <caption className="sr-only">{label}</caption>
      <colgroup>
        {widths.map((width, index) => (
          <col key={index} className={width} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {heads.map((head, index) => (
            <th key={head} scope="col" className={`h-9 ${index === heads.length - 1 && right.includes(index) ? "pr-7" : "pr-4"} text-micro font-semibold text-text-secondary ${right.includes(index) ? "text-right" : "text-left"}`}>
              {quiet.includes(index) ? <span className="sr-only">{head}</span> : head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

export const cell = "h-13 border-t border-border pr-4 text-body-sm";

/** A row that opens the answers. Without `href` there is nothing to open. */
export function ResultRow({ href, title, middle, score, chip }: { href?: string; title: string; middle: string; score: ReactNode; chip: ReactNode }) {
  const router = useRouter();
  return (
    <tr onClick={href ? () => router.push(href) : undefined} className={href ? "group cursor-pointer hover:bg-page" : ""}>
      <th scope="row" className={`${cell} text-left font-medium`}>
        {href ? (
          <Link href={href} onClick={(event) => event.stopPropagation()} className="group-hover:underline">
            {title}
          </Link>
        ) : (
          title
        )}
      </th>
      <td className={cell}>{middle}</td>
      <td className={`${cell} text-right font-semibold`}>{score}</td>
      <td className={`${cell} pr-0`}>
        <span className="flex items-center justify-end gap-3">
          {chip}
          <span className="w-4 text-text-subtle">{href && <ChevronRight aria-hidden size={16} strokeWidth={1.75} />}</span>
        </span>
      </td>
    </tr>
  );
}
