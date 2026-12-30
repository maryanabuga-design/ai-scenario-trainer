"use client";

import { Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BackButton } from "@/components/BackButton/BackButton";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { TRAINING_TITLE } from "@/lib/assessment";
import { awardsOf, type AwardImage } from "@/lib/awards";
import { formatDayYear } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { certificate } from "@/lib/progress";
import { awardHref, profileHref, trainingAwardHref } from "@/lib/routes";
import { CERTIFICATE_MONTHS } from "@/lib/training-rules";

export function AwardsView() {
  const { id, progress } = useStudent();
  const now = demoNow();
  const current = certificate(progress, now);
  const earned = [
    ...(current ? [{ ...current, title: TRAINING_TITLE, href: trainingAwardHref, image: undefined }] : []),
    ...awardsOf(id).map((award) => ({ ...award, href: awardHref(award.id) })),
  ];
  return (
    <main className="flex flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8">
      <BackButton href={profileHref} label="Back to profile" />
      <h1 className="mt-5.5 text-title-1">Awards</h1>
      <p className="mt-2 text-body text-text-secondary">
        Every training you finish gives you a certificate, valid for {CERTIFICATE_MONTHS} months.
        {earned.length > 0 && " Tap one to open it."}
      </p>
      {!current && (
        <section aria-labelledby="in-progress" className="mt-6.5">
          <h2 id="in-progress" className="text-heading">
            In progress
          </h2>
          <ul className="mt-3.5 grid grid-cols-2 gap-x-3.5 gap-y-6">
            <Badge href="/exams" title={TRAINING_TITLE} text="Pass the final exam" locked />
          </ul>
        </section>
      )}
      <section aria-labelledby="earned" className="mt-8">
        <h2 id="earned" className="text-heading">
          Earned
        </h2>
        {earned.length === 0 ? (
          <p className="mt-2 text-body-sm text-text-muted">No certificates yet. The first one will be here.</p>
        ) : (
          <ul className="mt-3.5 grid grid-cols-2 gap-x-3.5 gap-y-6">
            {earned.map(({ href, title, issuedAt, validUntil, image }) => (
              <Badge key={href} href={href} title={title} image={image} text={`${formatDayYear(issuedAt)}${validUntil <= now ? " · expired" : ""}`} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function Badge({ href, title, text, image, locked = false }: { href: string; title: string; text: string; image?: AwardImage; locked?: boolean }) {
  return (
    <li>
      <Link href={href} className="flex flex-col gap-2.5 rounded-sheet text-center">
        <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-sheet bg-track">
          {image ? (
            <Image src={image.src} alt={image.alt} fill loading="eager" sizes="200px" className="object-cover" />
          ) : (
            <Image
              src="/images/badge-passed.png"
              alt=""
              width={256}
              height={256}
              loading="eager"
              className={`size-[72%] object-contain ${locked ? "opacity-35 grayscale" : ""}`}
            />
          )}
          {locked && (
            <span className="absolute right-2.5 bottom-2.5 flex size-7.5 items-center justify-center rounded-full border-2 border-page bg-text-subtle text-text-on-dark">
              <Lock aria-hidden size={14} strokeWidth={1.75} />
            </span>
          )}
        </span>
        <span className="flex flex-col gap-0.5">
          <span className={`text-body font-semibold ${locked ? "text-text-muted" : ""}`}>{title}</span>
          <span className="text-caption text-text-subtle">{text}</span>
        </span>
      </Link>
    </li>
  );
}
