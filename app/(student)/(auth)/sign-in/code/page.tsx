import type { Metadata } from "next";
import { CodeView } from "@/components/CodeView/CodeView";

export const metadata: Metadata = { title: "Enter the code" };

export default function CodePage() {
  return <CodeView />;
}
