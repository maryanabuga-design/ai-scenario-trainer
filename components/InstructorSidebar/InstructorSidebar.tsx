"use client";

import { Bell, BookOpen, ChartNoAxesColumn, LayoutDashboard, MessageCircle, Route, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { Logo } from "@/components/Logo/Logo";
import { useUpdates } from "@/components/UpdatesView/useUpdates";
import { instructorGroups } from "@/lib/instructor-groups";
import { useInstructorProfile } from "@/lib/instructor-profile";
import { instructorProfileHref } from "@/lib/instructor-routes";
import { useConversations } from "@/lib/messages";
import { isActive } from "@/lib/navigation";
import { AccountMenu } from "./AccountMenu";
import { GroupMenu } from "./GroupMenu";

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

export function InstructorSidebar() {
  const { id, name } = useInstructor();
  const { photo } = useInstructorProfile(id);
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
      <GroupMenu groups={instructorGroups(id, students.length)} />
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
      <AccountMenu name={`${name.firstName} ${name.lastName}`} photo={photo} active={pathname === instructorProfileHref} />
    </aside>
  );
}
