"use client";

import { Check, Download } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { BackButton } from "@/components/BackButton/BackButton";
import { Button } from "@/components/Button/Button";
import { Logo } from "@/components/Logo/Logo";
import { useStudent } from "@/components/StudentGate/StudentGate";
import accounts from "@/content/accounts.json";
import details from "@/content/certificate.json";
import { courses } from "@/lib/content";

const COPIED_FOR_MS = 4000;

/** A certificate that can be saved as PDF and shared. */
export function CertificateScreen({
  back,
  text,
  training,
  number,
  facts,
  exam = false,
}: {
  back: { href: string; label: string };
  text: string;
  /** The name of the training. */
  training: string;
  number: string;
  facts: [label: string, value: string][];
  /** For the training of this app: names its courses and the final exam. */
  exam?: boolean;
}) {
  const { name } = useStudent();
  const [shared, setShared] = useState<string | null>(null);

  useEffect(() => {
    if (!shared) return;
    const timer = setTimeout(() => setShared(null), COPIED_FOR_MS);
    return () => clearTimeout(timer);
  }, [shared]);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Certificate: ${training}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setShared("Link copied");
      }
    } catch (error) {
      // closing the share sheet is not a problem
      if (!(error instanceof DOMException && error.name === "AbortError")) setShared("The link could not be shared");
    }
  }

  return (
    <>
      <main className="flex flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6">
        <div className="print:hidden">
          <BackButton {...back} />
          <h1 className="mt-5.5 text-title-1">Your certificate</h1>
          <p className="mt-2 text-body text-text-secondary">{text}</p>
        </div>
        <article
          aria-label="Training certificate"
          className="mt-5 rounded-card-lg border border-border bg-surface p-2.5 shadow-toast [print-color-adjust:exact] print:mt-0 print:shadow-none"
        >
          <div className="flex flex-col rounded-option border border-border-strong px-5 pt-5.5 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2.5 text-body-sm font-semibold">
                <Logo />
                Scenario Trainer
              </span>
              <span className="text-micro font-normal text-text-subtle">No. {number}</span>
            </div>
            <p className="mt-6.5 text-caption text-text-subtle">Training certificate · {details.kind}</p>
            <h2 className="mt-1.5 text-title-1">
              {name.firstName} {name.lastName}
            </h2>
            <p className="mt-2.5 text-body-sm text-text-secondary">
              has completed <strong className="font-semibold text-text">{training}</strong>
              {exam && " and passed the final exam"}.
            </p>
            {exam && (
              <ul className="mt-3.5 grid grid-cols-2 gap-x-2.5 gap-y-1.5">
                {courses.map(({ id, title }) => (
                  <li key={id} className="flex items-center gap-2 text-caption text-text-body">
                    <Check aria-hidden size={16} strokeWidth={1.75} className="shrink-0" />
                    {title}
                  </li>
                ))}
              </ul>
            )}
            <ul className="mt-4.5 grid grid-cols-2 gap-3 border-t border-border pt-4">
              {facts.map(([label, value]) => (
                <li key={label} className="flex flex-col gap-0.5">
                  <span className="text-micro font-normal text-text-subtle">{label}</span>
                  <span className="text-body-sm font-semibold">{value}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <Image src="/images/instructor-signature.png" alt="Signature of the instructor" width={67} height={37} loading="eager" />
                <span className="w-30 border-t border-text" />
                <span className="text-micro font-semibold">{accounts.instructor.name}, Instructor</span>
                <span className="text-micro font-normal text-text-subtle">
                  Issued by {details.issuer}
                  <br />
                  {details.address}
                </span>
              </div>
              <Image src="/images/certificate-seal.png" alt="Seal of Scenario Trainer" width={64} height={64} loading="eager" className="shrink-0" />
            </div>
            <div className="mt-4.5 flex items-center gap-3 border-t border-border pt-3.5">
              <Image
                src="/images/certificate-qr.png"
                alt="Code to check this certificate"
                width={56}
                height={56}
                loading="eager"
                className="shrink-0 rounded-chip border border-border-input"
              />
              <p className="text-micro font-normal text-text-subtle">
                Check it’s real: scan the code or go to {details.verifyAt} and enter No. {number}. Confirms completed training.
                It is not a professional licence.
              </p>
            </div>
          </div>
        </article>
        <p className="mt-4 text-center text-caption text-text-muted print:hidden">
          Demo: the number and the code are examples. The link opens the certificate only in this browser.
        </p>
      </main>
      <div className="sticky bottom-0 z-10 flex flex-col gap-2 border-t border-border bg-surface px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))] print:hidden">
        <Button wide onClick={() => window.print()}>
          <Download aria-hidden size={18} strokeWidth={1.5} />
          Download PDF
        </Button>
        <Button variant="secondary" wide onClick={share}>
          <span role="status">{shared ?? "Share link"}</span>
        </Button>
      </div>
    </>
  );
}
