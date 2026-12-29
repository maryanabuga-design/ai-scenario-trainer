import { CircleAlert, type LucideIcon } from "lucide-react";
import type { StatusLevel } from "@/components/StatusChip/StatusChip";
import type { Problem, Standing, StudentStatus } from "@/lib/student-status";

type Look = { level: StatusLevel; label: string; icon?: LucideIcon };

const problems: Record<Problem, Look> = {
  noAttempts: { level: "blocking", label: "No attempts left" },
  behind: { level: "warning", label: "Falling behind" },
  low: { level: "warning", label: "Low practice score" },
  inactive: { level: "warning", label: "Not active" },
  notStarted: { level: "neutral", label: "Hasn’t started", icon: CircleAlert },
};

const standings: Record<Standing, Look> = {
  attention: { level: "warning", label: "Needs attention" },
  onTrack: { level: "on-track", label: "On track" },
  finished: { level: "done", label: "Finished" },
  notStarted: { level: "neutral", label: "Not started" },
  notJoined: { level: "neutral", label: "Not joined" },
};

/** In a list of all students the design says only "Needs attention". */
export const standingLook = ({ standing }: StudentStatus) => standings[standing];
export const problemLook = ({ standing, problem }: StudentStatus) => (problem ? problems[problem] : standings[standing]);
/** In a list the chip also says which attempts are used. */
export const listLook = (status: StudentStatus) =>
  status.problem === "noAttempts" ? { ...problems.noAttempts, label: status.summary } : problemLook(status);
