/** One segment per step or question: done black, the current one lighter, the rest grey. */
export function StepStrip({ label, done, total }: { label: string; done: number; total: number }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="flex gap-1">
      {Array.from({ length: total }, (_, index) => (
        <div
          key={index}
          className={`h-1 flex-1 rounded-chip ${index < done ? "bg-text" : index === done ? "bg-text/35" : "bg-segment-off"}`}
        />
      ))}
    </div>
  );
}
