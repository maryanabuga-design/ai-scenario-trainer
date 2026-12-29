import Link from "next/link";

/** Tabs over a thin line. Every choice is an address. */
export function UnderlineTabs({ label, links, current }: { label: string; links: { id: string; title: string; href: string }[]; current: string }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-1 border-b border-border">
      {links.map(({ id, title, href }) => (
        <Link
          key={id}
          href={href}
          replace
          scroll={false}
          aria-current={id === current ? "page" : undefined}
          className={`-mb-px flex h-11 items-center border-b-2 px-3.5 text-body-sm ${id === current ? "border-text font-semibold" : "border-transparent font-medium text-text-subtle hover:text-text"}`}
        >
          {title}
        </Link>
      ))}
    </nav>
  );
}
