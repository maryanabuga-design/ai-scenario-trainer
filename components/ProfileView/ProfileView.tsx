"use client";

import { Award, Bell, ChevronRight, ClipboardList, LogOut, Mail, Signpost } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button, ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { InnerScreen } from "@/components/InnerScreen/InnerScreen";
import { LinkList, LinkRow } from "@/components/LinkList/LinkList";
import { useStudent } from "@/components/StudentGate/StudentGate";
import accounts from "@/content/accounts.json";
import { TRAINING_TITLE } from "@/lib/assessment";
import { findStudent, logOut } from "@/lib/auth";
import { courses } from "@/lib/content";
import { deadlineDay } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { useMyInstructor } from "@/lib/instructor-profile";
import { useProfile } from "@/lib/profile";
import { certificate, type StudentProgress } from "@/lib/progress";
import { awardsHref, editProfileHref, howExamsWorkHref, howScenariosWorkHref, notificationSettingsHref } from "@/lib/routes";
import { isCourseStarted } from "@/lib/tasks";
import { DemoActions } from "./DemoActions";

const { instructor } = accounts;

function trainingState(progress: StudentProgress) {
  if (certificate(progress, demoNow())) return "Completed · your certificate is ready";
  const started = courses.some((course) => isCourseStarted(progress, course));
  return `${started ? "In progress" : "Not started"} · finish by ${deadlineDay()}`;
}

export function ProfileView() {
  const { id, name, progress } = useStudent();
  const { photo } = useProfile(id);
  const fullName = `${name.firstName} ${name.lastName}`;
  const subject = encodeURIComponent(`${TRAINING_TITLE} · ${fullName}`);
  const facts = [
    ["Group", instructor.group],
    ["Instructor", useMyInstructor().name],
  ];
  return (
    <InnerScreen back={{ href: "/", label: "Back to Home" }} title="Profile">
      <section aria-label="Your details" className="mt-5 flex flex-col rounded-card-lg border border-border bg-surface px-4 pt-4.5 pb-4">
        <div className="flex items-center gap-3.5 border-b border-border pb-3.5">
          <Avatar name={fullName} photo={photo} size={64} tone="muted" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-title-3 wrap-anywhere">{fullName}</p>
            <p className="text-body-sm wrap-anywhere text-text-subtle">{findStudent(id)?.email}</p>
          </div>
        </div>
        <dl className="divide-y divide-border pb-3">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-3 text-body-sm">
              <dt className="text-text-subtle">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <ButtonLink href={editProfileHref} variant="secondary" size="desktop" wide>
          Edit details
        </ButtonLink>
      </section>
      <Link
        href={awardsHref}
        className="mt-7 flex items-center gap-3 rounded-card-lg border border-border bg-surface px-4 py-3.5 hover:bg-surface-muted"
      >
        <IconTile icon={Award} size={44} />
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="text-body font-semibold">Awards</span>
          <span className="text-caption text-text-subtle">See your certificates</span>
        </span>
        <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
      </Link>
      <Section title="Your training">
        <LinkList>
          <LinkRow href="/exams" icon={ClipboardList} title={TRAINING_TITLE} text={trainingState(progress)} />
        </LinkList>
      </Section>
      <Section title="Settings">
        <LinkList>
          <LinkRow href={notificationSettingsHref} icon={Bell} title="Notifications" text="Deadlines, exams, messages" />
        </LinkList>
      </Section>
      <Section title="Help">
        <LinkList>
          <LinkRow href={howScenariosWorkHref} icon={Signpost} title="How scenarios work" />
          <LinkRow href={howExamsWorkHref} icon={ClipboardList} title="How exams work" />
          <LinkRow
            href={`mailto:${instructor.email}?subject=${subject}`}
            icon={Mail}
            title="Contact your instructor"
            text={`Email · ${instructor.email}`}
          />
        </LinkList>
      </Section>
      <Section title="Demo">
        <DemoActions />
      </Section>
      <div className="mt-7 flex flex-col gap-2.5">
        <Button variant="secondary" wide onClick={logOut}>
          <LogOut aria-hidden size={18} strokeWidth={1.5} />
          Log out
        </Button>
        <p className="text-center text-caption text-text-subtle">To delete your account, contact your instructor.</p>
      </div>
    </InnerScreen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-7 flex flex-col gap-2.5">
      <h2 className="text-heading">{title}</h2>
      {children}
    </section>
  );
}
