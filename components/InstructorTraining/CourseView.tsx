"use client";

import Link from "next/link";
import { Button } from "@/components/Button/Button";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { BackLink, BigFact, cardLook } from "@/components/StudentProfile/parts";
import { RowChevron, TileRow } from "@/components/TileRow/TileRow";
import { Toast } from "@/components/Toast/Toast";
import groups from "@/content/groups.json";
import { findCourse } from "@/lib/content";
import { deadlineDay } from "@/lib/dates";
import { trainingHref, trainingTopicHref } from "@/lib/instructor-routes";
import { useTrainingChanges, type NewTopic } from "@/lib/training-changes";
import { courseStats } from "@/lib/training-stats";
import { EditTrainingDialog, useEditTraining } from "./EditTrainingDialog";
import { counted, NumberTile, percentText, RowFact } from "./parts";

export function CourseView({ courseId }: { courseId: string }) {
  const { group, now } = useGroupStudents();
  const { newTopics } = useTrainingChanges();
  const edit = useEditTraining();
  const course = findCourse(courseId);
  if (!course) return null;

  const { total, finished, testsPassed, weeksBehind, topics } = courseStats(group, course, now);
  const count = course.topics.length;
  // a new topic stands after its neighbour, or at the end when that one was taken out
  const added = newTopics.filter((topic) => topic.courseId === course.id);
  const after = (id: string | null) => added.filter((topic) => topic.after === id);
  const lost = added.filter((topic) => topic.after !== null && !course.topics.some(({ id }) => id === topic.after));
  const numberOf = (index: number) => index + 1 + [null, ...course.topics.slice(0, index).map(({ id }) => id)].reduce((sum, id) => sum + after(id).length, 0);

  return (
    <>
      <BackLink href={trainingHref}>All courses</BackLink>
      <PageHeader
        eyebrow={`Course · ${groups.current.name}`}
        title={course.title}
        description="Topics, lessons, quizzes and scenarios in this course, and how your group is doing in each."
        actions={
          <Button variant="secondary" size="desktop" onClick={() => edit.start("topics")}>
            Edit course
          </Button>
        }
      />
      <section aria-label="Course summary" className={cardLook}>
        <dl className="grid grid-cols-4 gap-4">
          <BigFact label="Deadline" value={deadlineDay()} text="Same for all courses" />
          <BigFact label="Finished this course" value={`${finished} of ${total}`} text={`Passed all ${count} topic tests`} />
          <BigFact label="Topic tests passed" value={`${testsPassed} of ${count * total}`} text={`${counted(count, "test")} × ${counted(total, "student")}`} />
          <BigFact label="Pace" value={weeksBehind ? `${counted(weeksBehind, "week")} behind` : "On pace"} text="Suggested: one topic a week" />
        </dl>
      </section>
      <section aria-labelledby="topics" className={cardLook}>
        <h2 id="topics" className="text-heading">
          Topics
        </h2>
        <p className="mt-1 text-caption text-text-muted">In the order students take them. Each topic test opens when its lessons are read.</p>
        <ol className="mt-2">
          <NewTopics list={after(null)} />
          {topics.map(({ topic, read, passed, score }, index) => (
            <li key={topic.id} className="contents">
              <Link href={trainingTopicHref(topic.id)} className="group flex min-h-18 items-start gap-4 border-t border-border py-[0.90625rem]">
                <TileRow
                  tile={<NumberTile round>{numberOf(index)}</NumberTile>}
                  height={42}
                  end={
                    <span className="flex items-baseline gap-4">
                      <RowFact label="Read lessons" value={`${read} of ${total}`} />
                      <RowFact label="Topic test passed" value={`${passed} of ${total}`} />
                      <RowFact label="Avg. test score" value={percentText(score)} />
                      <RowChevron />
                    </span>
                  }
                >
                  <span className="text-body font-semibold group-hover:underline">{topic.title}</span>
                  <span className="text-caption text-text-muted">
                    {[counted(topic.lessons.length, "lesson"), counted(topic.lessons.length, "quiz", "quizzes"), counted(topic.scenarios.length, "scenario")].join(" · ")}
                  </span>
                </TileRow>
              </Link>
              <NewTopics list={after(topic.id)} />
            </li>
          ))}
          <NewTopics list={lost} />
        </ol>
      </section>
      {edit.section && <EditTrainingDialog first={edit.section} courseId={course.id} now={now} onClose={edit.close} onSaved={edit.saved} />}
      <Toast side="instructor" message={edit.toast} onClose={edit.hideToast} />
    </>
  );
}

function NewTopics({ list }: { list: NewTopic[] }) {
  if (list.length === 0) return null;
  return (
    <ol>
      {list.map(({ id, title }) => (
        <li key={id} className="flex min-h-18 items-start gap-4 border-t border-border py-[0.90625rem]">
          <TileRow
            tile={<span aria-hidden className="size-8 rounded-full border-[1.5px] border-dashed border-border-control" />}
            height={42}
            end={<StatusChip level="neutral">No lessons yet</StatusChip>}
          >
            <span className="text-body font-semibold wrap-anywhere">{title}</span>
            <span className="text-caption text-text-muted">Students see it when it has lessons.</span>
          </TileRow>
        </li>
      ))}
    </ol>
  );
}
