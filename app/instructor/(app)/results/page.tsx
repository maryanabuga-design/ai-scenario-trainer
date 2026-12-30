import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView } from "@/components/ResultsView/ResultsView";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage() {
  // the test is in the address after "?", known only in the browser
  return (
    <Suspense>
      <ResultsView />
    </Suspense>
  );
}
