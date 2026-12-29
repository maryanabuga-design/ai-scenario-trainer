"use client";

import { Bell, BookOpen, ChartNoAxesColumn, LayoutDashboard, LogOut, MessageCircle, Route, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/Avatar/Avatar";
import { Logo } from "@/components/Logo/Logo";
import { useUpdates } from "@/components/UpdatesView/useUpdates";
import { logOutInstructor } from "@/lib/instructor-auth";
import { useConversations } from "@/lib/messages";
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
  const { updates, group: students } = useUpdates();
  const conversations = useConversations(students.filter(({ joinedAt }) => joinedAt !== undefined).map(({ id }) => id));
  const counts: Record<string, number> = {
    Messages: conversations.filter(({ unread }) => unread > 0).length,
    Updates: updates.filter(({ unread }) => unread).length,
  };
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
              {counts[label] > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-text px-1.5 text-micro font-semibold text-text-on-dark">
                  {counts[label]}
                  <span className="sr-only"> new</span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex min-h-14 items-center gap-3 py-2 pl-3">
        <Avatar name={name} size={36} tone="muted" />
        <span className="flex min-w-0 flex-1 flex-col wrap-anywhere">
          <span className="text-body-sm font-semibold">{name}</span>
          <span className="text-micro font-normal text-text-subtle">Instructor</span>
        </span>
        <button
          type="button"
          aria-label="Log out"
          onClick={logOutInstructor}
          className="flex size-11 shrink-0 items-center justify-center rounded-nav text-text-subtle hover:bg-surface-muted"
        >
          <LogOut aria-hidden size={18} strokeWidth={1.5} />
        </button>
      </div>
    </aside>
  );
}
