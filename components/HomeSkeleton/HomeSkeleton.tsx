const block = "bg-fill-secondary";

function CardLine({ widths }: { widths: [string, string] }) {
  return (
    <div className="flex items-center gap-3.5 rounded-card-lg border border-border bg-surface p-3">
      <div className={`size-16 shrink-0 rounded-option ${block}`} />
      <div className="flex flex-1 flex-col gap-2">
        <div className={`h-3.5 rounded-tile ${block} ${widths[0]}`} />
        <div className={`h-1 rounded-chip ${block}`} />
        <div className={`h-3 rounded-tile ${block} ${widths[1]}`} />
      </div>
    </div>
  );
}

/** Shown while the saved progress is read. */
export function HomeSkeleton() {
  return (
    <main aria-busy className="flex flex-1 flex-col px-4 pt-6 pb-8">
      <span className="sr-only">Loading</span>
      <div aria-hidden className="flex flex-col">
        <div className="flex items-center gap-3">
          <div className={`size-11 rounded-full ${block}`} />
          <div className={`h-4 w-27 rounded-tile ${block}`} />
          <div className={`ml-auto size-11 rounded-control ${block}`} />
        </div>
        <div className={`mt-7 h-7 w-4/5 rounded-tile ${block}`} />
        <div className={`mt-2 h-7 w-[55%] rounded-tile ${block}`} />
        <div className={`mt-5 h-12 rounded-control ${block}`} />
        <div className="mt-7 flex flex-col gap-3.5 rounded-card-lg border border-border bg-surface p-4.5">
          <div className="flex items-center gap-4">
            <div className={`size-16 shrink-0 rounded-full ${block}`} />
            <div className="flex flex-1 flex-col gap-2">
              <div className={`h-3.5 w-[90%] rounded-tile ${block}`} />
              <div className={`h-3 w-3/5 rounded-tile ${block}`} />
            </div>
          </div>
          <div className={`h-12 rounded-control ${block}`} />
        </div>
        <div className={`mt-7 mb-3 h-4.5 w-2/5 rounded-tile ${block}`} />
        <div className="flex flex-col gap-3">
          <CardLine widths={["w-[70%]", "w-1/2"]} />
          <CardLine widths={["w-3/5", "w-2/5"]} />
        </div>
      </div>
    </main>
  );
}
