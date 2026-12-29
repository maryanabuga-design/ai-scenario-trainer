import type { Metadata } from "next";
import { CertificateView } from "@/components/CertificateView/CertificateView";

export const metadata: Metadata = { title: "Your certificate" };

export default function CertificatePage() {
  return <CertificateView />;
}
