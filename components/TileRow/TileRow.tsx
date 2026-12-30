import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

/** The height of the row with a one-line title, in px: the tile or the text, whichever is higher. */
const heights = {
  32: "min-h-8",
  36: "min-h-9",
  38: "min-h-9.5",
  40: "min-h-10",
  42: "min-h-10.5",
  44: "min-h-11",
  48: "min-h-12",
  56: "min-h-14",
  58: "min-h-14.5",
  64: "min-h-16",
  72: "min-h-18",
};

export type RowHeight = keyof typeof heights;

/** Keeps something next to the first line of a row: a tile, or a button at the end. */
export function RowTop({ height, children }: { height: RowHeight; children: ReactNode }) {
  return <span data-row-top className={`flex shrink-0 items-center self-start ${heights[height]}`}>{children}</span>;
}

/**
 * A tile, a text and what stands at the end, for a flex row with `items-start`. The tile stays at the
 * top and the end stands on the first line of the title, so a longer text only grows downwards.
 */
export function TileRow({
  tile,
  height,
  gap = "gap-0.5",
  end,
  as: Text = "span",
  children,
}: {
  tile: ReactNode;
  height: RowHeight;
  /** Between the lines of the text. */
  gap?: string;
  end?: ReactNode;
  /** `div` when the text has headings or paragraphs. */
  as?: "span" | "div";
  children: ReactNode;
}) {
  return (
    <>
      <RowTop height={height}>{tile}</RowTop>
      <Text className={`flex min-w-0 flex-1 flex-col justify-center ${heights[height]}`}>
        <Text className="flex items-baseline gap-3">
          <Text className={`flex min-w-0 flex-1 flex-col ${gap}`}>{children}</Text>
          {end}
        </Text>
      </Text>
    </>
  );
}

/** An icon or a mark at the end: the empty character gives it the baseline and the height of a line. */
export function RowEnd({ children }: { children: ReactNode }) {
  return <span data-row-end className="flex h-[1lh] shrink-0 items-center text-body before:content-['\200b']">{children}</span>;
}

export function RowChevron({ size = 18, tone = "text-text-subtle" }: { size?: number; tone?: string }) {
  return (
    <RowEnd>
      <ChevronRight aria-hidden size={size} strokeWidth={1.5} className={tone} />
    </RowEnd>
  );
}
