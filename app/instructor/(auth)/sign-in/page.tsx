import type { Metadata } from "next";
import { InstructorSignInView } from "@/components/InstructorAuth/InstructorSignInView";

export const metadata: Metadata = { title: "Sign in" };

export default function InstructorSignInPage() {
  return <InstructorSignInView />;
}
