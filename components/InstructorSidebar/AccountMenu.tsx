import { LogOut, User } from "lucide-react";
import Link from "next/link";
import { useMenu } from "@/components/ActionsMenu/useMenu";
import { Avatar } from "@/components/Avatar/Avatar";
import { INSTRUCTOR_EMAIL, logOutInstructor } from "@/lib/instructor-auth";
import { instructorProfileHref } from "@/lib/instructor-routes";

const row = "flex min-h-12 w-full items-center gap-3 rounded-nav px-3 py-2 text-left text-body font-medium hover:bg-surface-muted focus-visible:-outline-offset-2";

/** The name at the bottom of the sidebar opens the account menu. */
export function AccountMenu({ name, photo, active }: { name: string; photo: string | null; active: boolean }) {
  const { buttonProps, menuProps, close } = useMenu((style, { top, left }) => {
    style.left = `${left}px`;
    style.bottom = `${window.innerHeight - top + 8}px`;
  });
  return (
    <>
      <button
        {...buttonProps}
        aria-label={`${name}, Instructor. Account menu`}
        className={`mt-auto flex min-h-14 items-center gap-3 rounded-nav px-3 py-2 text-left hover:bg-surface-muted ${active ? "bg-surface-muted" : ""}`}
      >
        <Avatar name={name} photo={photo} size={36} tone={active ? "white" : "muted"} />
        <span className="flex min-w-0 flex-1 flex-col wrap-anywhere">
          <span className="text-body-sm font-semibold">{name}</span>
          <span className="text-micro font-normal text-text-subtle">Instructor</span>
        </span>
      </button>
      <div {...menuProps} aria-label="Account" className="fixed inset-auto m-0 w-[280px] rounded-card border border-border bg-surface p-2 text-text shadow-menu">
        <div className="flex flex-col gap-0.5 border-b border-border px-3 pt-2.5 pb-3 wrap-anywhere">
          <p className="text-body font-semibold">{name}</p>
          <p className="text-caption text-text-muted">{INSTRUCTOR_EMAIL}</p>
        </div>
        <div role="none" className="py-1.5">
          <Link href={instructorProfileHref} role="menuitem" tabIndex={-1} aria-current={active ? "page" : undefined} onClick={close} className={row}>
            <User aria-hidden size={18} strokeWidth={1.5} />
            Profile and settings
          </Link>
        </div>
        <div role="none" className="border-t border-border pt-1.5">
          <button type="button" role="menuitem" tabIndex={-1} onClick={logOutInstructor} className={row}>
            <LogOut aria-hidden size={18} strokeWidth={1.5} />
            Log out
          </button>
        </div>
      </div>
    </>
  );
}
