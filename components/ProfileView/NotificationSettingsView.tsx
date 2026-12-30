"use client";

import { InnerScreen } from "@/components/InnerScreen/InnerScreen";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { Switch } from "@/components/Switch/Switch";
import { findStudent } from "@/lib/auth";
import { topicsToTell, updateProfile, useProfile, waysToSend, type NotificationSetting } from "@/lib/profile";
import { profileHref } from "@/lib/routes";

const texts: Record<NotificationSetting, { label: string; hint: string }> = {
  deadlines: { label: "Deadlines", hint: "7 days and 1 day before your training is due" },
  tests: { label: "Topic tests and exams", hint: "When one opens, and your results" },
  messages: { label: "Messages from your instructor", hint: "Extra attempts, reminders and notes" },
  renewal: { label: "Certificate renewal", hint: "30 days before a certificate expires" },
  practice: { label: "Practice reminders", hint: "A weekly nudge if you haven’t practised" },
  phone: { label: "On this phone", hint: "Notifications on your lock screen" },
  email: { label: "By email", hint: "" },
};

export function NotificationSettingsView() {
  const { id } = useStudent();
  const { notifications } = useProfile(id);
  const list = (settings: readonly NotificationSetting[]) => (
    <ul className="divide-y divide-border rounded-card-lg border border-border bg-surface px-4">
      {settings.map((setting) => (
        <li key={setting} className="relative py-2">
          <Switch
            label={texts[setting].label}
            hint={texts[setting].hint || (findStudent(id)?.email ?? "")}
            checked={notifications[setting]}
            onChange={(on) => updateProfile(id, { notifications: { ...notifications, [setting]: on } })}
          />
        </li>
      ))}
    </ul>
  );
  return (
    <InnerScreen back={{ href: profileHref, label: "Back to profile" }} title="Notifications">
      <p className="mt-5 mb-3 text-body-sm text-text-muted">Choose what we tell you about.</p>
      {list(topicsToTell)}
      <h2 className="mt-7 mb-2.5 text-heading">How to send them</h2>
      {list(waysToSend)}
      <p className="mt-4 text-center text-caption text-text-muted">
        Demo: nothing is sent to a phone or by email. Your choices are kept in this browser.
      </p>
    </InnerScreen>
  );
}
