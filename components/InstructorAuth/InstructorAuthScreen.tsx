import { ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { AuthScreenProps } from "@/components/AuthScreen/AuthScreen";
import { LogoMark } from "@/components/Logo/Logo";

const pictures = {
  invite: "/images/instructor-first-aid-class.webp",
  details: "/images/instructor-classroom.webp",
  signIn: "/images/instructor-firefighter-door.webp",
  code: "/images/instructor-evacuation-plan.webp",
  expired: "/images/instructor-team-waiting.webp",
};

/** The frame of the instructor sign-in and invite screens: a picture on the left, the text and one action on the right. */
export function InstructorAuthScreen({
  picture,
  back,
  before,
  title,
  text,
  children,
  action,
  onSubmit,
}: AuthScreenProps & { picture: keyof typeof pictures }) {
  const look = "flex w-full max-w-[420px] flex-col gap-6";
  const content = (
    <>
      {back && (
        <Link href={back.href} aria-label={back.label} className="flex min-h-11 items-center gap-1.5 self-start text-body font-medium hover:underline">
          <ChevronLeft aria-hidden size={18} strokeWidth={1.75} />
          Back
        </Link>
      )}
      {before}
      <div className="flex flex-col gap-2">
        <h1 className="text-display">{title}</h1>
        <p className="text-body-lg text-text-muted">{text}</p>
      </div>
      {children}
      <div className="flex flex-col">{action}</div>
    </>
  );
  return (
    <div className="flex min-h-dvh min-w-[1024px] bg-surface">
      <div className="relative w-[44%] shrink-0 overflow-hidden bg-text text-text-on-dark">
        <Image src={pictures[picture]} alt="" fill loading="eager" sizes="44vw" className="object-cover" />
        <div className="absolute top-12 left-14 flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-nav bg-surface text-text">
            <LogoMark size={20} />
          </span>
          <span className="text-body-lg font-semibold">Scenario Trainer</span>
        </div>
      </div>
      <main className="flex min-w-0 flex-1 items-center justify-center p-12">
        {onSubmit ? (
          <form
            noValidate
            className={look}
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
          >
            {content}
          </form>
        ) : (
          <div className={look}>{content}</div>
        )}
      </main>
    </div>
  );
}
