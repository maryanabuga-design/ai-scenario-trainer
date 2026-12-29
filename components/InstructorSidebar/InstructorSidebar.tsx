"use client";

import { Bell, BookOpen, ChartNoAxesColumn, LayoutDashboard, MessageCircle, Route, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/Avatar/Avatar";
import { Logo } from "@/components/Logo/Logo";
import { isActive } from "@/lib/navigation";

const HOME = "/instructor";

const items = [
  { href: HOME, label: "Overview", Icon: LayoutDashboard },
  { href: `${HOME}/students`, label: "Students", Icon: Users },
  { href: `${HOME}/training`, label: "Training", Icon: Route },
  { href: `${HOME}/results`, label: "Results", Icon: ChartNoAxesColumn },
  { href: `${HOME}/content`, label: "Content", Icon: BookOpen },
  { href: `${HOME}/messages`, label: "Messages", Icon: MessageCircle },
  { href: `${HOME}/updates`, label: "Updates", Icon: Bell },
];

export function InstructorSidebar({ name, group }: { name: string; group: string }) {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 flex h-dvh w-62 shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-surface px-4 py-6">
      <div className="flex items-center gap-2.5 px-1">
        <Logo />
        <span className="text-body font-semibold">Scenario Trainer</span>
      </div>
      <p className="flex min-h-11 items-center rounded-nav border border-border px-3 text-body-sm font-medium">
        <span className="sr-only">Group: </span>
        {group}
      </p>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {items.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href, HOME);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-nav px-3 text-body ${active ? "bg-surface-muted font-semibold" : "font-medium hover:bg-surface-muted"}`}
            >
              <Icon aria-hidden size={20} strokeWidth={1.5} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex min-h-14 items-center gap-3 px-3 py-2">
        <Avatar name={name} size={36} tone="dark" />
        <span className="flex flex-col">
          <span className="text-body-sm font-semibold">{name}</span>
          <span className="text-micro font-normal text-text-subtle">Instructor</span>
        </span>
      </div>
    </aside>
  );
}
