import type { Metadata } from "next";
import { UploadCheckView } from "@/components/AddContent/UploadCheckView";

export const metadata: Metadata = { title: "Check your file" };

export default function UploadCheckPage() {
  return <UploadCheckView />;
}
