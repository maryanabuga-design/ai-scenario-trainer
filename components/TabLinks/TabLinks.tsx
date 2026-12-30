import Link from "next/link";

/** The grey switcher of the instructor app when every choice is an address. */
export function TabLinks({ label, links, current }: { label: string; links: { id: string; title: string; href: string }[]; current: string }) {
  return (
    <nav aria-label={label} className="inline-flex flex-wrap gap-0.5 rounded-control bg-track p-1">
      {links.map(({ id, title, href }) => {
        const chosen = id === current;
        return (
          // 36px high in the design; the touch area is 44px
          <Link
            key={id}
            href={href}
            replace
            scroll={false}
            aria-current={chosen ? "true" : undefined}
            className={`relative flex h-9 items-center rounded-nav px-3.5 text-body-sm whitespace-nowrap after:absolute after:-inset-y-1 after:inset-x-0 ${chosen ? "bg-surface font-semibold text-switch-text shadow-switch" : "font-medium text-text-hover hover:text-text"}`}
          >
            {title}
          </Link>
        );
      })}
    </nav>
  );
}
