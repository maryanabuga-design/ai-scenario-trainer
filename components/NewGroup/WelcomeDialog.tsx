"use client";

import { BookOpen, LayoutDashboard, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { LogoMark } from "@/components/Logo/Logo";
import { Modal } from "@/components/Modal/Modal";

const points: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Users, title: "Invite your students", text: "By email. They join on their phone." },
  { icon: LayoutDashboard, title: "Follow their progress", text: "See who is on track and help those who are stuck." },
  { icon: BookOpen, title: "Improve the content", text: "Check questions and fix the ones students find unclear." },
];

/** Shown once, after the invite is accepted. */
export function WelcomeDialog({ open, onClose, firstName, group }: { open: boolean; onClose: () => void; firstName: string; group: string }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="welcome"
      className="m-auto w-[calc(100%-3rem)] max-w-[560px] rounded-sheet bg-surface text-text shadow-dialog-desktop backdrop:bg-scrim-desktop"
    >
      <div className="flex items-center gap-4 border-b border-border px-8 py-7">
        <LogoMark size={40} />
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="welcome" className="text-title-1 wrap-anywhere">
            Welcome, {firstName}
          </h2>
          <p className="text-body text-text-subtle">You’re the instructor of {group}.</p>
        </div>
      </div>
      <div className="flex flex-col gap-6 px-8 pt-7 pb-8">
        <h3 className="text-heading">Here’s what you can do</h3>
        <ul className="flex flex-col gap-4.5">
          {points.map(({ icon, title, text }) => (
            <li key={title} className="flex items-start gap-3.5">
              <IconTile icon={icon} />
              <div className="flex flex-col gap-0.5">
                <p className="text-body font-semibold">{title}</p>
                <p className="text-body-sm text-text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <Button wide onClick={onClose}>
          Got it
        </Button>
      </div>
    </Modal>
  );
}
