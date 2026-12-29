import type { Metadata } from "next";
import { NameView } from "@/components/NameView/NameView";

export const metadata: Metadata = { title: "Check your name" };

export default function NamePage() {
  return <NameView />;
}
