import { Button } from "@/components/Button/Button";

export const PAGE_SIZE = 10;

/** Below a long list: what is shown, and Previous and Next. `page` counts from 0. */
export function Pages({ page, total, onPage, note }: { page: number; total: number; onPage: (page: number) => void; note?: string }) {
  const last = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);
  return (
    <div className="flex min-h-17 items-center justify-between gap-3 border-t border-border px-4 py-3">
      <p aria-live="polite" className="text-caption text-text-muted">
        {total > PAGE_SIZE ? `Showing ${page * PAGE_SIZE + 1}–${Math.min(total, (page + 1) * PAGE_SIZE)} of ${total}` : `Showing ${total} of ${total}`}
        {note && ` · ${note}`}
      </p>
      {last > 0 && (
        <div className="flex gap-2">
          <Button variant="secondary" size="desktop" disabled={page === 0} onClick={() => onPage(page - 1)}>
            Previous
          </Button>
          <Button variant="secondary" size="desktop" disabled={page === last} onClick={() => onPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
