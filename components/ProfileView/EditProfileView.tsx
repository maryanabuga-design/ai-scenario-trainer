"use client";

import { Camera, Lock } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { InnerScreen } from "@/components/InnerScreen/InnerScreen";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { FieldError, TextField } from "@/components/TextField/TextField";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import accounts from "@/content/accounts.json";
import { findStudent, writeName } from "@/lib/auth";
import { useMyInstructor } from "@/lib/instructor-profile";
import { isPhone, preparePhoto, updateProfile, useProfile } from "@/lib/profile";
import { profileHref } from "@/lib/routes";

const saved: ToastMessage = { title: "Changes saved" };

export function EditProfileView() {
  const [visit, setVisit] = useState(0);
  // Next.js keeps the page after leaving it: what was not saved is forgotten
  useEffect(() => () => setVisit((count) => count + 1), []);
  return <EditForm key={visit} />;
}

function EditForm() {
  const { id, name } = useStudent();
  const profile = useProfile(id);
  const [firstName, setFirstName] = useState(name.firstName);
  const [lastName, setLastName] = useState(name.lastName);
  const [phone, setPhone] = useState(profile.phone);
  const [photo, setPhoto] = useState(profile.photo);
  const [photoError, setPhotoError] = useState(false);
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState<ToastMessage | null>(null);
  const first = useRef<HTMLInputElement>(null);
  const last = useRef<HTMLInputElement>(null);
  const tel = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const { instructor } = accounts;
  const fixed = [
    ["Email", findStudent(id)?.email],
    ["Group", instructor.group],
    ["Instructor", useMyInstructor().name],
  ];

  async function choosePhoto({ target }: ChangeEvent<HTMLInputElement>) {
    const chosen = target.files?.[0];
    // the same file can be chosen again
    target.value = "";
    if (!chosen) return;
    try {
      setPhoto(await preparePhoto(chosen));
      setPhotoError(false);
    } catch {
      setPhotoError(true);
    }
  }

  function save() {
    setChecked(true);
    const names = { firstName: firstName.trim(), lastName: lastName.trim() };
    if (!names.firstName) return first.current?.focus();
    if (!names.lastName) return last.current?.focus();
    if (!isPhone(phone.trim())) return tel.current?.focus();
    writeName(id, names);
    updateProfile(id, { phone: phone.trim(), photo });
    // a new object, so that saving twice shows the message again
    setMessage({ ...saved });
  }

  return (
    <form
      noValidate
      className="flex flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <InnerScreen back={{ href: profileHref, label: "Back to profile" }} title="Edit details">
        <div className="mt-6 flex flex-col items-center gap-2.5">
          <Avatar name={`${firstName} ${lastName}`} photo={photo} size={88} tone="white" />
          <input ref={file} type="file" accept="image/*" aria-label="Choose a photo" hidden onChange={choosePhoto} />
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" size="desktop" onClick={() => file.current?.click()}>
              <Camera aria-hidden size={18} strokeWidth={1.5} />
              {photo ? "Change photo" : "Add photo"}
            </Button>
            {photo && (
              <Button variant="outline" size="desktop" onClick={() => setPhoto(null)}>
                Remove photo
              </Button>
            )}
          </div>
          <div role="status">
            {photoError && <FieldError id="photo-error">This file can’t be opened. Choose a JPG or PNG picture.</FieldError>}
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-4">
          <TextField
            ref={first}
            label="First name"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            error={checked && !firstName.trim() ? "Enter your first name." : null}
          />
          <TextField
            ref={last}
            label="Last name"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            hint="This is the name on your certificates. Use your full legal name."
            error={checked && !lastName.trim() ? "Enter your last name." : null}
          />
          <TextField
            ref={tel}
            type="tel"
            label="Phone (optional)"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            hint="For urgent messages from your instructor."
            error={checked && !isPhone(phone.trim()) ? "Enter the full number, using digits, spaces and +." : null}
          />
        </div>
        <h2 className="mt-7 text-heading">Set by your organisation</h2>
        <p className="mt-1 mb-1 text-body-sm text-text-muted">To change these, contact your instructor.</p>
        <dl>
          {fixed.map(([label, value]) => (
            <div key={label} className="relative flex flex-col gap-0.5 border-b border-border py-3 pr-8">
              <dt className="text-caption text-text-subtle">{label}</dt>
              <dd className="text-body font-medium text-text-muted">
                {value}
                <Lock aria-hidden size={16} strokeWidth={1.5} className="absolute top-1/2 right-0 -translate-y-1/2 text-text-subtle" />
              </dd>
            </div>
          ))}
        </dl>
      </InnerScreen>
      <div className="sticky bottom-0 z-10 border-t border-border bg-surface px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        <Button type="submit" wide>
          Save changes
        </Button>
      </div>
      <Toast message={message} onClose={() => setMessage(null)} />
    </form>
  );
}
