"use client";

import { Camera, CircleHelp, ExternalLink, Lock, Mail, MessageCircle, Send, Shield, Users, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button, ButtonLink } from "@/components/Button/Button";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { IconTile } from "@/components/IconTile/IconTile";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { ClosedGroupDialog } from "@/components/InstructorSidebar/ClosedGroupDialog";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { cardLook, ProfileCard } from "@/components/StudentProfile/parts";
import { Switch } from "@/components/Switch/Switch";
import { FieldError } from "@/components/TextField/TextField";
import { RowChevron, RowEnd, TileRow } from "@/components/TileRow/TileRow";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import accounts from "@/content/accounts.json";
import { INSTRUCTOR_EMAIL } from "@/lib/instructor-auth";
import { instructorGroups, studentCount, type InstructorGroup } from "@/lib/instructor-groups";
import { emailTopics, updateInstructorProfile, useInstructorProfile, type EmailTopic } from "@/lib/instructor-profile";
import { preparePhoto } from "@/lib/profile";
import { EditDetailsDialog } from "./EditDetailsDialog";

const { admin, supportEmail, invitedInstructor } = accounts;

const emailTexts: Record<EmailTopic, { label: string; hint: string }> = {
  help: { label: "A student needs your help", hint: "Used all attempts, or is falling behind a week before the deadline" },
  groups: { label: "Your group changes", hint: "Your admin added you to a group" },
  weekly: { label: "Weekly group summary", hint: "Every Monday: who joined, passed a topic test or is falling behind" },
};

const mail = (to: string, subject: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}`;

/** The account of the instructor: details, groups, who to contact and what comes by email. */
export function InstructorProfileView() {
  const { id } = useInstructor();
  const { group } = useGroupStudents();
  const { emails } = useInstructorProfile(id);
  const [asked, setAsked] = useState<InstructorGroup | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), [setToast]);

  // Next.js keeps the page after leaving it: come back to it with nothing open
  useEffect(
    () => () => {
      setAsked(null);
      setToast(null);
    },
    [],
  );

  return (
    <>
      <PageHeader title="Profile and settings" description="Your details, your groups and who to contact." />
      <DetailsCard onSaved={setToast} />
      <div className="grid grid-cols-2 items-start gap-6">
        <div className="flex flex-col gap-6">
          <ProfileCard icon={Users} title="Your groups">
            <ul className="flex flex-col gap-4">
              {instructorGroups(id, group.length).map((item) => (
                <li key={item.id}>
                  {item.open ? (
                    <Link href="/instructor" className={groupRow}>
                      <GroupContent group={item} />
                    </Link>
                  ) : (
                    <button type="button" aria-haspopup="dialog" onClick={() => setAsked(item)} className={groupRow}>
                      <GroupContent group={item} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </ProfileCard>
          <ProfileCard icon={Shield} title="Who to contact">
            <div className="flex items-center gap-3.5 pt-2">
              <Avatar name={admin.name} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-body font-medium">{admin.name}</p>
                <p className="text-caption text-text-subtle">Admin · groups and accounts</p>
              </div>
              <ButtonLink href={mail(admin.email, "Scenario Trainer")} variant="secondary" size="desktop" aria-label={`Email ${admin.name}`}>
                <Mail aria-hidden size={18} strokeWidth={1.5} />
                Email
              </ButtonLink>
            </div>
          </ProfileCard>
        </div>
        <div className="flex flex-col gap-6">
          <ProfileCard icon={Mail} title="Email notifications" text="We email you only when something needs you. Everything is also in Updates.">
            <ul className="divide-y divide-border">
              {emailTopics.map((topic) => (
                <li key={topic} className="relative py-2">
                  <Switch {...emailTexts[topic]} checked={emails[topic]} onChange={(on) => updateInstructorProfile(id, { emails: { ...emails, [topic]: on } })} />
                </li>
              ))}
            </ul>
            <p className="text-caption text-text-muted">Demo: no emails are sent. Your choices are kept in this browser.</p>
          </ProfileCard>
          <ProfileCard icon={CircleHelp} title="Help and support">
            <ul className="-mb-3 divide-y divide-border">
              <HelpRow icon={MessageCircle} title="Contact support" text="For technical problems with the app" href={mail(supportEmail, "Help with Scenario Trainer")} />
              <HelpRow icon={Send} title="Send feedback" text="Tell us what to improve" href={mail(supportEmail, "Feedback on Scenario Trainer")} />
            </ul>
          </ProfileCard>
        </div>
      </div>
      <ClosedGroupDialog group={asked} onClose={() => setAsked(null)} />
      <Toast side="instructor" message={toast} onClose={hideToast} />
    </>
  );
}

const groupRow = "group flex w-full items-start gap-4 rounded-card bg-page p-4 text-left";

function GroupContent({ group: { name, students, training, when, addedOn, picture } }: { group: InstructorGroup }) {
  return (
    <>
      <TileRow
        tile={<Image src={`/images/${picture}.webp`} alt="" width={64} height={64} className="size-16 shrink-0 rounded-control object-cover" />}
        height={64}
        end={<RowChevron />}
      >
        <span className="text-body-lg font-semibold group-hover:underline">{name}</span>
        <span className="text-caption text-text-muted">{`${studentCount(students)} · ${training} · ${when}`}</span>
        <span className="text-micro font-normal text-text-subtle">{`Added by ${admin.name}, admin, on ${addedOn}`}</span>
      </TileRow>
    </>
  );
}

function HelpRow({ icon, title, text, href }: { icon: LucideIcon; title: string; text: string; href: string }) {
  return (
    <li>
      <a href={href} className="group flex min-h-19 items-start gap-3 py-4.25">
        <TileRow
          tile={<IconTile icon={icon} size={36} />}
          height={42}
          end={
            <RowEnd>
              <ExternalLink aria-hidden size={16} strokeWidth={1.5} className="text-text-subtle" />
            </RowEnd>
          }
        >
          <span className="text-body font-medium group-hover:underline">{title}</span>
          <span className="text-caption text-text-subtle">{text}</span>
        </TileRow>
      </a>
    </li>
  );
}

function DetailsCard({ onSaved }: { onSaved: (message: ToastMessage) => void }) {
  const { id, name } = useInstructor();
  const { phone, photo } = useInstructorProfile(id);
  const [editing, setEditing] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const fullName = `${name.firstName} ${name.lastName}`;
  const facts = [
    { label: "Email", value: INSTRUCTOR_EMAIL, fixed: true },
    { label: "Phone", value: phone || "Not added" },
    { label: "Role", value: "Instructor", fixed: true },
  ];

  useEffect(
    () => () => {
      setEditing(false);
      setPhotoError(false);
    },
    [],
  );

  async function choosePhoto({ target }: ChangeEvent<HTMLInputElement>) {
    const chosen = target.files?.[0];
    // the same file can be chosen again
    target.value = "";
    if (!chosen) return;
    try {
      updateInstructorProfile(id, { photo: await preparePhoto(chosen) });
      setPhotoError(false);
      onSaved({ title: "Photo saved", detail: "Your students see it in Messages." });
    } catch {
      setPhotoError(true);
    }
  }

  return (
    <section aria-label="Your details" className={`${cardLook} flex flex-col gap-5`}>
      <div className="flex items-center gap-5">
        <Avatar name={fullName} photo={photo} size={88} tone="muted" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <h2 className="text-title-2 wrap-anywhere">{fullName}</h2>
          <p className="flex items-center gap-2 text-body-sm text-text-muted">
            <span className="rounded-chip bg-text px-2 py-0.5 text-micro font-semibold text-text-on-dark">Instructor</span>
            {invitedInstructor.organisation}
          </p>
        </div>
        <input ref={file} type="file" accept="image/*" aria-label="Choose a photo" hidden onChange={choosePhoto} />
        <div className="flex gap-2">
          <Button variant="secondary" size="desktop" onClick={() => file.current?.click()}>
            <Camera aria-hidden size={18} strokeWidth={1.5} />
            {photo ? "Change photo" : "Add photo"}
          </Button>
          <Button variant="secondary" size="desktop" onClick={() => setEditing(true)}>
            Edit details
          </Button>
        </div>
      </div>
      <div role="status" className="empty:hidden">
        {photoError && <FieldError id="photo-error">This file can’t be opened. Choose a JPG or PNG picture.</FieldError>}
      </div>
      <dl className="divide-y divide-border">
        {facts.map(({ label, value, fixed }) => (
          <div key={label} className="flex min-h-11 items-center justify-between gap-4 py-2">
            <dt className="text-body-sm text-text-muted">{label}</dt>
            <dd className="flex items-center gap-2 text-body font-medium wrap-anywhere">
              {value}
              {fixed && <Lock aria-hidden size={16} strokeWidth={1.5} className="shrink-0 text-text-subtle" />}
            </dd>
          </div>
        ))}
      </dl>
      <p className="flex items-center gap-2 text-caption text-text-muted">
        <Lock aria-hidden size={16} strokeWidth={1.5} className="text-text-subtle" />
        Email and role are set by your admin.
      </p>
      {editing && (
        <EditDetailsDialog
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onSaved({ title: "Changes saved" });
          }}
        />
      )}
    </section>
  );
}
