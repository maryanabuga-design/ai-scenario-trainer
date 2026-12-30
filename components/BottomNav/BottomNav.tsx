"use client";

import { BookOpen, ChartNoAxesColumn, ClipboardList, House, Signpost } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive } from "@/lib/navigation";

const items = [
  { href: "/", label: "Home", Icon: House },
  { href: "/materials", label: "Materials", Icon: BookOpen },
  { href: "/scenarios", label: "Scenarios", Icon: Signpost },
  { href: "/exams", label: "Exams", Icon: ClipboardList },
  { href: "/progress", label: "Progress", Icon: ChartNoAxesColumn },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-10 grid grid-cols-5 border-t border-border bg-surface px-1 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      {items.map(({ href, label, Icon }) => {
        const active = isActive(pathname, href, "/") || (href === "/" && isActive(pathname, "/tasks", "/"));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-13 flex-col items-center justify-center gap-1 rounded-control text-micro focus-visible:-outline-offset-2 ${active ? "font-semibold text-text" : "font-normal text-text-subtle hover:text-text"}`}
          >
            <Icon aria-hidden size={22} strokeWidth={1.5} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
