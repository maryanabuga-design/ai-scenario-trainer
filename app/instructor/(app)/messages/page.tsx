import type { Metadata } from "next";
import { Suspense } from "react";
import { InboxView } from "@/components/InboxView/InboxView";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  // the open conversation is in the address after "?", known only in the browser
  return (
    <Suspense>
      <InboxView />
    </Suspense>
  );
}
