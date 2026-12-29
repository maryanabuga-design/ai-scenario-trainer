"use client";

import { Bell, Calendar, ClipboardList, MessageCircle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import { InnerScreen } from "@/components/InnerScreen/InnerScreen";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { timeAgo } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { useMyInstructor } from "@/lib/instructor-profile";
import { notificationsOf, readNotificationsSeenAt, writeNotificationsSeenAt, type Notification } from "@/lib/notifications";
import { useReminders } from "@/lib/reminders";
import { useTrainingChanges } from "@/lib/training-changes";

const icons = { test: ClipboardList, training: Calendar, extra: RotateCcw, reminder: Bell, message: MessageCircle };

export function NotificationsView() {
  const { id, progress } = useStudent();
  const list = notificationsOf(progress, useReminders(id), useTrainingChanges().news, useMyInstructor().name);
  // what was new when the page opened stays under "New" until the student leaves it
  const [seenAt, setSeenAt] = useState(() => readNotificationsSeenAt(id));
  const latest = Math.max(demoNow(), list[0]?.at ?? 0);

  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(leaving.current);
    writeNotificationsSeenAt(id, latest);
    return () => {
      // Next.js keeps the page and its state after leaving it; the timeout skips effects that only run again
      leaving.current = setTimeout(() => setSeenAt(latest));
    };
  }, [id, latest]);

  return (
    <InnerScreen back={{ href: "/", label: "Back to Home" }} title="Notifications">
      {list.length === 0 && <p className="mt-6 text-body text-text-secondary">Nothing yet. Test results and news will be here.</p>}
      <Group id="new" title="New" unread list={list.filter(({ at }) => at > seenAt)} />
      <Group id="earlier" title="Earlier" list={list.filter(({ at }) => at <= seenAt)} />
    </InnerScreen>
  );
}

function Group({ id, title, list, unread = false }: { id: string; title: string; list: Notification[]; unread?: boolean }) {
  if (list.length === 0) return null;
  const now = demoNow();
  return (
    <section aria-labelledby={id} className="mt-6">
      <h2 id={id} className="text-caption font-semibold text-text-muted">
        {title}
      </h2>
      <ul>
        {list.map((item) => (
          <li key={item.id} className="border-b border-border">
            <Link href={item.href} className="flex items-start gap-3 py-3.5">
              <IconTile icon={icons[item.kind]} tone="white" />
              <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className={`text-body ${unread ? "font-semibold" : "font-medium"}`}>{item.title}</span>
                <span className="text-body-sm wrap-anywhere text-text-secondary">{item.text}</span>
                <span className="text-micro font-normal text-text-subtle">{timeAgo(item.at, now)}</span>
              </span>
              <span className="w-2 shrink-0 pt-1.5">
                {unread && <span role="img" aria-label="Unread" className="block size-2 rounded-full bg-text" />}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
