import { LogoMark } from "@/components/Logo/Logo";

export function LoadingScreen() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-7 bg-text text-text-on-dark">
      <LogoMark size={56} />
      <div aria-hidden className="h-[3px] w-30 overflow-hidden rounded-chip bg-text-on-dark/16">
        <div className="h-full w-[45%] animate-loading-bar rounded-chip bg-surface motion-reduce:animate-none" />
      </div>
      <p role="status" className="text-body text-text-on-dark-muted">
        Getting your training ready…
      </p>
    </main>
  );
}
