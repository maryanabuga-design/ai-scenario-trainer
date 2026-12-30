import { LogoMark } from "@/components/Logo/Logo";

/** Covers the phone column. `onOpened`: play the opening animation and say when the screen behind it is visible. */
export function Splash({ onOpened }: { onOpened?: () => void }) {
  const opening = onOpened !== undefined;
  return (
    <div
      className={`absolute inset-0 z-40 flex h-dvh flex-col items-center justify-center gap-5 overflow-hidden bg-text text-text-on-dark ${opening ? "animate-launch-cover" : ""}`}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onOpened?.();
      }}
    >
      <LogoMark size={88} className={opening ? "animate-launch-mark" : undefined} />
      <p className={`text-title-3 ${opening ? "animate-launch-name" : ""}`}>Scenario Trainer</p>
    </div>
  );
}
