import type { Practice, StudentProgress } from "@/lib/progress";

const day = (month: number, date: number, hour = 10) => new Date(2026, month - 1, date, hour).getTime();
const done = (correct: number, total: number, doneAt: number): Practice => ({ firstScore: { correct, total }, doneAt });
const lesson = (correct: number, total: number, doneAt: number) => ({ readAt: doneAt, quiz: done(correct, total, doneAt) });
const test = (correct: number, startedAt: number) => ({
  attempts: [{ startedAt, finishedAt: startedAt + 12 * 60_000, score: { correct, total: 20 } }],
});

/**
 * What the demo student has done by 17 Dec: 2 of 4 topics in Fire safety, 1 of 3 in Electrical safety and an
 * unfinished scenario. The design screens show different numbers in places; every screen is calculated from this.
 */
export const demoProgress: StudentProgress = {
  courseId: "fire",
  joinedAt: day(11, 3, 9),
  lessons: {
    "responding-to-an-alarm": lesson(5, 5, day(11, 3)),
    "checking-the-route": lesson(5, 5, day(11, 4)),
    "moving-through-smoke": lesson(4, 5, day(11, 5)),
    "assembly-point-and-headcount": lesson(6, 6, day(11, 6)),
    "what-to-say-on-the-phone": lesson(4, 5, day(12, 1)),
    "handing-over-to-responders": lesson(3, 5, day(12, 2)),
    "checking-breathing": lesson(5, 5, day(12, 11)),
    "recovery-position": lesson(2, 5, day(12, 12)),
    "bleeding-and-burns": lesson(5, 5, day(12, 14)),
    "starting-chest-compressions": lesson(4, 5, day(12, 16)),
    "flood-warnings-and-alerts": lesson(5, 5, day(12, 15)),
    "before-the-water-rises": lesson(4, 5, day(12, 16, 12)),
    "spotting-damaged-cables": lesson(5, 5, day(11, 24)),
    "water-and-electricity": lesson(4, 5, day(11, 25)),
    "reporting-a-fault": lesson(5, 5, day(11, 26)),
    "reading-warning-signs": lesson(4, 5, day(12, 9)),
  },
  scenarios: {
    "headcount-at-the-assembly-point": done(3, 4, day(11, 10)),
    "a-frayed-cable": done(5, 6, day(11, 27)),
    "evacuating-a-crowded-hall": {
      answers: {
        "evacuating-a-crowded-hall-s1": ["b"],
        "evacuating-a-crowded-hall-s2": ["a"],
        "evacuating-a-crowded-hall-s3": ["a"],
      },
    },
  },
  tests: {
    evacuation: test(18, day(11, 14)),
    "calling-for-help": test(16, day(12, 17, 8)),
    "electrical-hazards": test(17, day(12, 1)),
  },
  exam: { attempts: [] },
};
