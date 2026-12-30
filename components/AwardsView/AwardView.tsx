"use client";

import { Award } from "lucide-react";
import { ButtonLink } from "@/components/Button/Button";
import { CertificateScreen } from "@/components/CertificateView/CertificateScreen";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { InnerScreen } from "@/components/InnerScreen/InnerScreen";
import { useStudent } from "@/components/StudentGate/StudentGate";
import details from "@/content/certificate.json";
import { awardsOf } from "@/lib/awards";
import { formatDayYear } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { awardsHref } from "@/lib/routes";

const back = { href: awardsHref, label: "Back to awards" };

/** The certificate of an earlier training. */
export function AwardView({ awardId }: { awardId: string }) {
  const { id } = useStudent();
  const award = awardsOf(id).find((item) => item.id === awardId);
  if (!award) {
    return (
      <InnerScreen back={back} title="Certificate">
        <div className="mt-5">
          <EmptyState icon={Award} action={<ButtonLink href={awardsHref}>See your awards</ButtonLink>}>
            This certificate is not in your account.
          </EmptyState>
        </div>
      </InnerScreen>
    );
  }
  const expired = award.validUntil <= demoNow();
  const until = formatDayYear(award.validUntil);
  return (
    <CertificateScreen
      back={back}
      text={expired ? `This certificate expired on ${until}.` : `This certificate is valid until ${until}.`}
      training={award.title}
      number={award.number}
      facts={[
        ["Issued", formatDayYear(award.issuedAt)],
        [expired ? "Expired" : "Valid until", until],
        ["Format", details.format],
      ]}
    />
  );
}
