import { Award, ClipboardCheck, ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import { HowItWorks } from "@/components/HowItWorks/HowItWorks";
import { Point } from "@/components/InfoRow/InfoRow";
import { courses, topics } from "@/lib/content";
import { CERTIFICATE_MONTHS, FINAL_EXAM, TOPIC_TEST } from "@/lib/training-rules";

export const metadata: Metadata = { title: "How exams work" };

export default function HowExamsWorkPage() {
  return (
    <HowItWorks
      picture="/images/exams-path-to-certificate.webp"
      title="Show what you know"
      text="Your instructor assigns a training. You learn each topic, pass a short topic test, then take one final exam."
      back={{ href: "/exams", label: "Close and go to Exams" }}
    >
      <ul className="flex flex-col gap-4">
        <Point
          icon={ClipboardList}
          title="A short topic test after each topic"
          text={`${TOPIC_TEST.questions} questions on what you just learned.`}
        />
        <Point
          icon={ClipboardCheck}
          title="One final exam"
          text={`${FINAL_EXAM.questions} questions from all ${courses.length} courses, ${FINAL_EXAM.minutes} minutes, opens after all ${topics.length} topic tests.`}
        />
        <Point
          icon={Award}
          title="One certificate"
          text={`One certificate for all courses. Pass the final exam to earn it. Valid for ${CERTIFICATE_MONTHS} months.`}
        />
      </ul>
    </HowItWorks>
  );
}
