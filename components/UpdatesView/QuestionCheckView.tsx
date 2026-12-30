"use client";

import { Check, CircleAlert } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/Button/Button";
import { ActionBar } from "@/components/ContentEditor/parts";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { IconTile } from "@/components/IconTile/IconTile";
import { Breadcrumb } from "@/components/InstructorTraining/parts";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { RowChevron, TileRow } from "@/components/TileRow/TileRow";
import { placeName } from "@/lib/content-drafts";
import { updatesHref } from "@/lib/instructor-routes";
import { useTrainingChanges } from "@/lib/training-changes";
import { fixQuestionHref, needFix, questionsToFix, whereToFix } from "@/lib/updates";

/** The questions our check stopped, each with its problem. They are fixed in Content. */
export function QuestionCheckView() {
  const list = questionsToFix(useTrainingChanges().drafts);
  const [first] = list;
  const samePlace = new Set(list.map(({ draft }) => placeName(draft.place))).size === 1;
  return (
    <>
      <Breadcrumb start={{ href: updatesHref, label: "Updates" }} current="Question check" />
      {first ? (
        <>
          <PageHeader title={needFix(list.length)} description={`Our check found ${list.length === 1 ? "it" : "them"} in ${whereToFix(list)}. Students don’t see ${list.length === 1 ? "it until you fix it" : "them until you fix them"}.`} />
          <section aria-labelledby="to-fix" className="rounded-card-lg border border-border bg-surface px-6 pt-6 pb-2">
            <h2 id="to-fix" className="text-heading">
              What to fix
            </h2>
            <ul>
              {list.map((item) => {
                const { draft: { id, row, place, question }, problem } = item;
                return (
                <li key={id} className="border-t border-border first:border-t-0">
                  <Link href={fixQuestionHref(item)} className="group flex min-h-20 items-start gap-3.5 py-4.75">
                    <TileRow
                      tile={<IconTile icon={CircleAlert} tone={problem.kind === "noAnswer" ? "blocking" : "warning"} size={32} />}
                      height={42}
                      end={<RowChevron />}
                    >
                      <span className="text-body font-medium group-hover:underline">{`Question ${row} · ${question.text}`}</span>
                      <span className="text-caption text-text-muted">{`${problem.title}.${samePlace ? "" : ` ${placeName(place)}`}`}</span>
                    </TileRow>
                  </Link>
                </li>
                );
              })}
            </ul>
          </section>
          <ActionBar note="Fixed questions go live as soon as you publish them.">
            <ButtonLink href={fixQuestionHref(first)} size="desktop">{`Fix question ${first.draft.row}`}</ButtonLink>
          </ActionBar>
        </>
      ) : (
        <>
          <PageHeader title="No questions to fix" />
          <EmptyState icon={Check} action={<ButtonLink href={updatesHref} variant="secondary">Back to Updates</ButtonLink>}>
            Our check found nothing else. New files are checked when you upload them.
          </EmptyState>
        </>
      )}
    </>
  );
}
