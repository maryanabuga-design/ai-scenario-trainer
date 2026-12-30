import type { Metadata } from "next";
import { CertificateView } from "@/components/CertificateView/CertificateView";

export const metadata: Metadata = { title: "Your certificate" };

export default function TrainingAwardPage() {
  return <CertificateView back={{ href: "/profile/awards", label: "Back to awards" }} />;
}
