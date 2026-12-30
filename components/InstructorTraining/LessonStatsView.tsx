"use client";

import { BookOpen, ChevronRight, CircleAlert, Target } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ButtonLink } from "@/components/Button/Button";
import { StudentPanelHost, usePanel } from "@/components/GroupOverview/StudentPanelHost";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { cell, ProfileCard, SmallTable } from "@/components/StudentProfile/parts";
import { findLesson, topicOfLesson } from "@/lib/content";
import { contentPageHref, editLessonHref, trainingCourseHref, trainingLessonHref, trainingTopicHref } from "@/lib/instructor-routes";
import { statusOf } from "@/lib/student-status";
import { courseOf, lessonStats } from "@/lib/training-stats";
import { LessonPreview } from "./LessonPreview";
import { Breadcrumb, counted, NumberCard, NumberTile, percentText, StudentRow } from "./parts";

const listed = (numbers: number[]) => (numbers.length === 1 ? `question ${numbers[0]}` : `questions ${numbers.slice(0, -1).join(", ")} and ${numbers.at(-1)}`);

export function LessonStatsView({ lessonId }: { lessonId: string }) {
  const { group, now } = useGroupStudents();
  const panel = usePanel();
  const [preview, setPreview] = useState(false);
  const lesson = findLesson(lessonId);
  const topic = topicOfLesson(lessonId);
  const statuses = useMemo(() => group.map((student) => statusOf(student, now)), [group, now]);

  useEffect(() => () => setPreview(false), []);

  if (!lesson || !topic) return null;
  const { total, read, tried, passed, score, questions, notPassed } = lessonStats(group, lesson);
  const course = courseOf(topic.id);
  const index = topic.lessons.indexOf(lesson);
  const next = topic.lessons[index + 1];
  const list = notPassed.map(({ student }) => statuses.find((status) => status.student === student)).filter((status) => status !== undefined);

  return (
    <>
      <Breadcrumb
        path={[
          { href: trainingCourseHref(course.id), label: course.title },
          { href: trainingTopicHref(topic.id), label: topic.title },
        ]}
        current={`Lesson ${index + 1}`}
      />
      <PageHeader
        eyebrow={`${topic.title} · Lesson ${index + 1} of ${topic.lessons.length} · about ${lesson.minutes} min to read`}
        title={lesson.title}
        description="How your group did in this lesson and its quiz."
        actions={
          <ButtonLink href={editLessonHref(lesson.id)} variant="secondary" size="desktop">
            Edit lesson
          </ButtonLink>
        }
      />
      <ul aria-label="The lesson in numbers" className="grid grid-cols-3 gap-4">
        <NumberCard label="Read the lesson" value={`${read} of ${total}`} text="Students" />
        <NumberCard label="Quiz passed on the first try" value={`${passed} of ${total}`} text="Students" />
        <NumberCard label="Average quiz score" value={percentText(score)} text="First try" />
      </ul>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-5">
        <div className="flex flex-col gap-5">
          <ProfileCard icon={Target} title="Quiz questions" text={`${counted(lesson.quiz.length, "question")} at the end of the lesson. Hardest first.`}>
            <SmallTable label="Quiz questions" heads={["Question", "Right on first try", "Students"]} widths={["", "w-[20%]", "w-[16%]"]} right={[1]}>
              {questions.map(({ question, number, percent, right, asked }) => (
                <tr key={question.id}>
                  <th scope="row" className={`${cell} py-2.5 text-left font-medium`}>
                    <Link href={contentPageHref({ question: question.id })} className="hover:underline">
                      {`${number}. ${question.text}`}
                    </Link>
                  </th>
                  <td className={`${cell} text-right font-semibold`}>{percentText(percent)}</td>
                  <td className={cell}>{`${right} of ${asked}`}</td>
                </tr>
              ))}
            </SmallTable>
          </ProfileCard>
          <ProfileCard
            icon={BookOpen}
            title="In this lesson"
            aside={
              <button type="button" onClick={() => setPreview(true)} className="flex min-h-11 items-center gap-1 text-body-sm font-medium underline underline-offset-4">
                See as a student
                <ChevronRight aria-hidden size={14} strokeWidth={1.75} />
              </button>
            }
          >
            <ol className="-mb-3">
              {lesson.sections.map(({ heading, text }, position) => (
                <li key={position} className="flex items-start gap-3.5 border-t border-border py-3 first:border-t-0">
                  <NumberTile>{position + 1}</NumberTile>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-body-sm font-semibold">{heading}</span>
                    <span className="text-caption text-text-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </ProfileCard>
        </div>
        <ProfileCard
          icon={CircleAlert}
          title="Didn’t pass on the first try"
          text={notPassed.length ? `${counted(notPassed.length, "student")}. They can retake the quiz, it doesn’t count towards the result.` : tried ? "Everyone who took the quiz passed." : "Nobody has taken the quiz yet."}
        >
          {notPassed.length > 0 && (
            <ul className="-mb-3">
              {notPassed.map(({ student, score: result, missed }) => (
                <StudentRow
                  key={student.id}
                  student={student}
                  text={`${result.correct} of ${result.total} right · missed ${listed(missed)}`}
                  onOpen={() => panel.setOpenId(student.id)}
                />
              ))}
            </ul>
          )}
        </ProfileCard>
      </div>
      {next && (
        <div className="flex justify-end">
          <ButtonLink href={trainingLessonHref(next.id)} variant="secondary" size="desktop">
            {`Next: Lesson ${index + 2} · ${next.title}`}
            <ChevronRight aria-hidden size={18} strokeWidth={1.75} />
          </ButtonLink>
        </div>
      )}
      <LessonPreview lesson={preview ? lesson : null} onClose={() => setPreview(false)} />
      <StudentPanelHost panel={panel} list={list} statuses={statuses} label={lesson.title} now={now} />
    </>
  );
}
