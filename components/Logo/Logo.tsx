export function LogoMark({ size, className }: { size: number; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 100 100" fill="currentColor" className={className}>
      <path d="M24 14h52a6 6 0 0 1 6 6c0 14-10 24-22 30 12 6 22 16 22 30a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6c0-14 10-24 22-30-12-6-22-16-22-30a6 6 0 0 1 6-6z" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-tile bg-text text-text-on-dark">
      <LogoMark size={18} />
    </span>
  );
}
