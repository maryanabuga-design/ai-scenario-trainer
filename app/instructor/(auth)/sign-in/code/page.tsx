import type { Metadata } from "next";
import { InstructorCodeView } from "@/components/InstructorAuth/InstructorSignInView";

export const metadata: Metadata = { title: "Enter the code" };

export default function InstructorCodePage() {
  return <InstructorCodeView />;
}
