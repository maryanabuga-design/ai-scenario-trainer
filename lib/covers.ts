import type { Lesson } from "@/lib/content";

/** The pictures the instructor can choose for a lesson, by file name in `public/images`, with what they show. */
export const covers: Record<string, string> = {
  "lesson-moving-through-smoke": "A person crouches below the smoke and moves along the wall to the exit",
  "lesson-flood-lobby": "Two people wait in a lobby as water comes in, next to the stairs and a lift",
  "topic-evacuation": "A staff member shows people the way out of a hall",
  "scenario-smoke-in-corridor": "People walk to the exit below smoke under the ceiling",
  "scenario-assembly-point": "People wait at the assembly point while one of them turns back to the building",
  "topic-calling-for-help": "A person on the phone waves to two responders in a corridor",
  "topic-first-aid": "A man in a mustard jacket takes supplies from a first aid cabinet next to a wall-mounted AED",
  "topic-flood": "A person carries a box down the stairs to a flooded floor",
  "electrical-frayed-cable": "A colleague looks at the damaged cable of a coffee machine",
  "topic-working-near-panels": "A person stands at a distance from an electrical panel",
  "topic-if-someone-gets-a-shock": "A person calls for help and switches off the power while a colleague sits on the floor",
};

/** The lessons that have an illustration in the design. */
const firstCovers: Record<string, string> = {
  "moving-through-smoke": "lesson-moving-through-smoke",
  "before-the-water-rises": "lesson-flood-lobby",
  "moving-to-higher-ground": "lesson-flood-lobby",
  "safe-distance-from-panels": "electrical-frayed-cable",
};

/** The picture of a lesson. It stands after the first section. */
export function coverOf({ id, cover }: Pick<Lesson, "id" | "cover">) {
  const file = cover === undefined ? firstCovers[id] : cover;
  return file && file in covers ? { file, alt: covers[file] } : undefined;
}
