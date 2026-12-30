import earlier from "@/content/awards.json";
import { validUntil } from "@/lib/progress";

/** The picture on the tile of an award. Without one the tile has the badge. */
export type AwardImage = { src: string; alt: string };

/** A certificate of an earlier training. */
export type Award = { id: string; title: string; number: string; issuedAt: number; validUntil: number; image?: AwardImage };

type Prepared = { id: string; title: string; number: string; issuedAt: string; image?: AwardImage };

const prepared = earlier as Record<string, Prepared[]>;

export const awardIds = Object.values(prepared).flatMap((list) => list.map(({ id }) => id));

/** The certificates from before this training, newest first. */
export function awardsOf(accountId: string): Award[] {
  return (prepared[accountId] ?? [])
    .map((award) => {
      const issuedAt = new Date(award.issuedAt).getTime();
      return { ...award, issuedAt, validUntil: validUntil(issuedAt) };
    })
    .sort((a, b) => b.issuedAt - a.issuedAt);
}
