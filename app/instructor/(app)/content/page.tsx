import type { Metadata } from "next";
import { Suspense } from "react";
import { ContentView } from "@/components/ContentView/ContentView";

export const metadata: Metadata = { title: "Content" };

export default function ContentPage() {
  // what is open is in the address after "?", known only in the browser
  return (
    <Suspense>
      <ContentView />
    </Suspense>
  );
}
