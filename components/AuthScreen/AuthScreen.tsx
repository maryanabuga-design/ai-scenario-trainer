import type { ReactNode } from "react";
import { BackButton } from "@/components/BackButton/BackButton";
import { Logo } from "@/components/Logo/Logo";

export type AuthScreenProps = {
  back?: { href: string; label: string };
  /** Above the title: a picture, an icon or a note. */
  before?: ReactNode;
  title: string;
  text: ReactNode;
  children?: ReactNode;
  action: ReactNode;
  /** Makes the screen a form. */
  onSubmit?: () => void;
};

/** The frame of the sign-in and invite screens: the product name or a back button, the text, one action below. */
export function AuthScreen({
  back,
  before,
  title,
  text,
  children,
  action,
  onSubmit,
}: AuthScreenProps) {
  const content = (
    <>
      <main className="flex flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6">
        {back ? (
          <BackButton {...back} />
        ) : (
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="text-body font-semibold">Scenario Trainer</span>
          </div>
        )}
        {before}
        <h1 className={`text-title-1 ${before || back ? "mt-6" : "mt-10"}`}>{title}</h1>
        <p className="mt-2.5 text-body text-text-secondary">{text}</p>
        {children && <div className="mt-6 flex flex-col gap-4">{children}</div>}
      </main>
      <div className="flex flex-col gap-2.5 px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">{action}</div>
    </>
  );
  if (!onSubmit) return content;
  return (
    <form
      noValidate
      className="flex flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {content}
    </form>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return <p className="text-caption text-text-muted">{children}</p>;
}

/** A demo action: it does what the demo cannot wait for or type. */
export function DemoAction({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 items-center self-start text-caption text-text-muted underline underline-offset-2"
    >
      {children}
    </button>
  );
}
