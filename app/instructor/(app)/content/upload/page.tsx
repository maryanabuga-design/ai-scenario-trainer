import type { Metadata } from "next";
import { Suspense } from "react";
import { UploadFileView } from "@/components/AddContent/UploadFileView";

export const metadata: Metadata = { title: "Upload your file" };

export default function UploadFilePage() {
  // the place of the questions is in the address after "?", known only in the browser
  return (
    <Suspense>
      <UploadFileView />
    </Suspense>
  );
}
