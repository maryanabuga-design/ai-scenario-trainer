"use client";

import { CircleQuestionMark } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Breadcrumb } from "@/components/InstructorTraining/parts";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import type { Place } from "@/lib/content";
import { topicOfPlace } from "@/lib/content-drafts";
import { contentHref } from "@/lib/instructor-routes";

const kinds: Place["kind"][] = ["quiz", "test", "exam"];
const names: Record<Place["kind"], string> = { quiz: "quiz", test: "topic test", exam: "final exam" };

export const placeKind = ({ kind }: Place) => names[kind];

/** Where the new questions go, from the address. Undefined when there is no such place. */
export function usePlace(): Place | undefined {
  const search = useSearchParams();
  const kind = kinds.find((item) => item === search.get("to"));
  const id = search.get("id");
  const place = kind && id ? { kind, id } : undefined;
  return place && topicOfPlace(place) ? place : undefined;
}

export const AddHeader = ({ place, title, text, actions }: { place?: Place; title: string; text?: string; actions?: ReactNode }) => (
  <>
    <Breadcrumb start={{ href: contentHref, label: "Content" }} current={place ? `Add ${placeKind(place)} questions` : "Add questions"} />
    <PageHeader title={title} description={text} actions={actions} />
  </>
);

export const NoPlace = () => (
  <>
    <AddHeader title="Add questions" />
    <EmptyState
      icon={CircleQuestionMark}
      action={
        <ButtonLink href={contentHref} size="desktop">
          Back to Content
        </ButtonLink>
      }
    >
      Choose in Content where the questions go.
    </EmptyState>
  </>
);
