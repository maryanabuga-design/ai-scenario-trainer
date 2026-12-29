import type { Metadata } from "next";
import { Suspense } from "react";
import { UpdatesView } from "@/components/UpdatesView/UpdatesView";

export const metadata: Metadata = { title: "Updates" };

export default function UpdatesPage() {
  // the tab is in the address after "?", known only in the browser
  return (
    <Suspense>
      <UpdatesView />
    </Suspense>
  );
}
