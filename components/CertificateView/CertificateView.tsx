"use client";

import { Award } from "lucide-react";
import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { useStudent } from "@/components/StudentGate/StudentGate";
import details from "@/content/certificate.json";
import { trainingMinutes, TRAINING_TITLE } from "@/lib/assessment";
import { formatDay, formatDayYear, formatDuration } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { certificate } from "@/lib/progress";
import { percent } from "@/lib/scoring";
import { CertificateScreen } from "./CertificateScreen";

/** The certificate of the training in this app. */
export function CertificateView({ back }: { back: { href: string; label: string } }) {
  const { progress } = useStudent();
  const earned = certificate(progress, demoNow());

  if (!earned) {
    return (
      <LearnScreen back={back}>
        <h1 className="mt-4.5 mb-5 text-title-1">Your certificate</h1>
        <EmptyState icon={Award} action={<ButtonLink href="/exams">See your path</ButtonLink>}>
          Pass the final exam to get your certificate.
        </EmptyState>
      </LearnScreen>
    );
  }

  const issued = formatDayYear(earned.issuedAt);
  return (
    <CertificateScreen
      back={back}
      text="You’ve completed the whole training."
      training={TRAINING_TITLE}
      number={details.number}
      exam
      facts={[
        ["Final exam", `${percent(earned.score)}%`],
        ["Training time", formatDuration(trainingMinutes())],
        ["Issued", issued],
        ["Valid until", formatDayYear(earned.validUntil)],
        ["Training dates", progress.joinedAt === undefined ? issued : `${formatDay(progress.joinedAt)} – ${issued}`],
        ["Format", details.format],
      ]}
    />
  );
}
