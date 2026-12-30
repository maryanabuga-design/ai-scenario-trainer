import { BookOpen, ChevronDown, ChevronRight, CircleQuestionMark, ClipboardList, FilePen, Search, Signpost, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import { TileRow } from "@/components/TileRow/TileRow";
import { countIn, filterLibrary, libraryFilters, type LibraryFilter, type LibraryItem, type LibraryTopic } from "@/lib/content-library";
import { contentPageHref, type ContentParams } from "@/lib/instructor-routes";
import { filterCountLook, filterLook } from "./parts";

const looks: Record<LibraryItem["kind"], { icon: LucideIcon; tone: "lesson" | "scenario" | "neutral" }> = {
  lesson: { icon: BookOpen, tone: "lesson" },
  scenario: { icon: Signpost, tone: "scenario" },
  test: { icon: ClipboardList, tone: "neutral" },
  draft: { icon: FilePen, tone: "neutral" },
  question: { icon: CircleQuestionMark, tone: "neutral" },
};

/** `base` is what stays in the address: the course and the filter. */
export function Library({
  topics,
  filter,
  base,
  chosen,
  openTopicId,
}: {
  topics: LibraryTopic[];
  filter: LibraryFilter;
  base: ContentParams;
  chosen?: { kind: LibraryItem["kind"]; id: string };
  /** The topic of what is open. */
  openTopicId?: string;
}) {
  const [search, setSearch] = useState("");
  /** What the instructor opened or closed. */
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const found = filterLibrary(topics, filter, search);
  const narrowed = filter !== "all" || search.trim() !== "";
  const isOpen = (id: string) => toggled[id] ?? (id === openTopicId || (!openTopicId && id === topics[0]?.id));
  return (
    <section aria-label="Library" className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-4">
      <div className="relative">
        <Search aria-hidden size={18} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-subtle" />
        <input
          type="search"
          aria-label="Search content"
          placeholder="Search content"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-11 w-full rounded-control border border-border-input bg-surface pr-3.5 pl-10 text-body placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
        />
      </div>
      <nav aria-label="Filter content" className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {(Object.keys(libraryFilters) as LibraryFilter[]).map((item) => {
          const active = item === filter;
          return (
            <Link key={item} href={contentPageHref({ course: base.course, ...(item !== "all" && { show: item }) })} replace scroll={false} aria-current={active ? "true" : undefined} className={filterLook(active)}>
              {libraryFilters[item]}
              {item !== "all" && <span className={filterCountLook(active)}>{countIn(topics, item)}</span>}
            </Link>
          );
        })}
      </nav>
      {found.length === 0 && (
        <p role="status" className="px-2.5 py-8 text-center text-body-sm text-text-secondary">
          {search.trim() ? `Nothing found for “${search.trim()}”.` : "Nothing here. That’s good."}
        </p>
      )}
      <ul className="flex flex-col">
        {found.map(({ id, title, groups }) => {
          const open = narrowed || isOpen(id);
          const Chevron = open ? ChevronDown : ChevronRight;
          return (
            <li key={id} className="border-t border-border first:border-t-0">
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  disabled={narrowed}
                  onClick={() => setToggled({ ...toggled, [id]: !open })}
                  className="flex min-h-14 w-full items-center gap-2.5 rounded-control px-4 text-left text-body font-semibold enabled:hover:bg-page"
                >
                  <Chevron aria-hidden size={18} strokeWidth={1.75} className="shrink-0" />
                  {title}
                </button>
              </h2>
              {open &&
                groups.map((group) => (
                  <div key={group.title} className="border-t border-border pt-2.5 pb-1.5 first-of-type:border-t-0 first-of-type:pt-0">
                    <h3 className="flex justify-between px-4 text-micro text-text-subtle">
                      {group.title}
                      <span>{group.items.length}</span>
                    </h3>
                    <ul>
                      {group.items.map((item) => (
                        <Row key={`${item.kind}-${item.id}`} item={item} base={base} chosen={chosen?.kind === item.kind && chosen.id === item.id} />
                      ))}
                    </ul>
                  </div>
                ))}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Row({ item: { kind, title, text, open, fix }, base, chosen }: { item: LibraryItem; base: ContentParams; chosen: boolean }) {
  const { icon, tone } = looks[kind];
  return (
    <li>
      <Link
        href={contentPageHref({ ...base, ...open })}
        scroll={false}
        aria-current={chosen ? "true" : undefined}
        className={`flex min-h-16 items-start gap-3 rounded-control px-4 py-3.25 ${chosen ? "bg-surface-muted" : "hover:bg-page"}`}
      >
        <TileRow tile={<IconTile icon={icon} tone={chosen ? "black" : fix ? "blocking" : tone} size={32} />} height={38} gap="gap-px">
          <span className={`line-clamp-2 text-body-sm ${chosen ? "font-semibold" : "font-medium"}`}>{title}</span>
          <span className="text-micro font-normal text-text-muted">{text}</span>
        </TileRow>
      </Link>
    </li>
  );
}
