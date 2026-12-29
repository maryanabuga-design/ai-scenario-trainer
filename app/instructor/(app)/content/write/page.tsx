import type { Metadata } from "next";
import { Suspense } from "react";
import { WriteQuestionsView } from "@/components/AddContent/WriteQuestionsView";

export const metadata: Metadata = { title: "Write questions" };

export default function WriteQuestionsPage() {
  // the place of the questions is in the address after "?", known only in the browser
  return (
    <Suspense>
      <WriteQuestionsView />
    </Suspense>
  );
}
