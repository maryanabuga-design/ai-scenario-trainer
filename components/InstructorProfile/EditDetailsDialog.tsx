import { useRef, useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { TextField } from "@/components/TextField/TextField";
import { writeInstructorName } from "@/lib/instructor-auth";
import { updateInstructorProfile, useInstructorProfile } from "@/lib/instructor-profile";
import { isPhone } from "@/lib/profile";

/** The name, the phone and removing the photo. */
export function EditDetailsDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { id, name } = useInstructor();
  const profile = useInstructorProfile(id);
  const [firstName, setFirstName] = useState(name.firstName);
  const [lastName, setLastName] = useState(name.lastName);
  const [phone, setPhone] = useState(profile.phone);
  const [photo, setPhoto] = useState(profile.photo);
  const [checked, setChecked] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const last = useRef<HTMLInputElement>(null);
  const tel = useRef<HTMLInputElement>(null);

  function save() {
    setChecked(true);
    const names = { firstName: firstName.trim(), lastName: lastName.trim() };
    if (!names.firstName) return first.current?.focus();
    if (!names.lastName) return last.current?.focus();
    if (!isPhone(phone.trim())) return tel.current?.focus();
    writeInstructorName(id, names);
    updateInstructorProfile(id, { phone: phone.trim(), photo });
    onSaved();
  }

  return (
    <DesktopDialog
      open
      onClose={onClose}
      title="Edit details"
      text="Your students see your name and your photo."
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="edit-details">
            Save changes
          </Button>
        </>
      }
    >
      <form
        id="edit-details"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="grid grid-cols-2 items-start gap-3">
          <TextField
            ref={first}
            label="First name"
            autoComplete="given-name"
            maxLength={40}
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            error={checked && !firstName.trim() ? "Enter your first name." : null}
          />
          <TextField
            ref={last}
            label="Last name"
            autoComplete="family-name"
            maxLength={40}
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            error={checked && !lastName.trim() ? "Enter your last name." : null}
          />
        </div>
        <TextField
          ref={tel}
          type="tel"
          label="Phone (optional)"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          hint="Only your admin sees it."
          error={checked && !isPhone(phone.trim()) ? "Enter the full number, using digits, spaces and +." : null}
        />
        {photo && (
          <div className="flex items-center gap-3">
            <Avatar name={`${firstName} ${lastName}`} photo={photo} size={52} />
            <Button variant="outline" size="desktop" onClick={() => setPhoto(null)}>
              Remove photo
            </Button>
          </div>
        )}
      </form>
    </DesktopDialog>
  );
}
