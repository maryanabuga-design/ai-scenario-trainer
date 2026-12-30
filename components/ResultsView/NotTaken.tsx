import { ArrowRight, ChartNoAxesColumn } from "lucide-react";
import { ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { useCourseChoice } from "@/components/InstructorGate/CourseChoice";
import type { Assessment } from "@/lib/assessment";
import { topics } from "@/lib/content";
import { studentsHref } from "@/lib/instructor-routes";
import type { TestResults } from "@/lib/results";

/** Before the first finished attempt. */
export function NotTaken({ test, results: { total, unlocked } }: { test: Assessment; results: TestResults }) {
  const { setCourse, setStudentsFilter } = useCourseChoice();
  const { topic, course } = test;
  const opens = topic ? `they finish all ${topic.lessons.length} ${topic.title} lessons` : `they pass all ${topics.length} topic tests`;
  return (
    <section className="flex flex-col items-center gap-2 rounded-card-lg border border-border bg-surface px-6 py-14 text-center">
      <span className="mb-2">
        <IconTile icon={ChartNoAxesColumn} size={64} />
      </span>
      <h2 className="text-title-3">No one has taken the {topic ? `${topic.title} test` : "final exam"} yet</h2>
      <p className="max-w-[460px] text-body text-text-muted">
        {total === 0 ? "Invite your students first: their results will be here." : `It opens for each student when ${opens}. ${unlocked} of ${total} students have finished so far.`}
      </p>
      <span className="mt-3">
        <ButtonLink
          href={studentsHref}
          variant="secondary"
          onClick={() => {
            setCourse(course);
            setStudentsFilter("all");
          }}
        >
          {total === 0 ? "Go to Students" : "See who’s close"}
          <ArrowRight aria-hidden size={18} strokeWidth={1.75} />
        </ButtonLink>
      </span>
    </section>
  );
}
