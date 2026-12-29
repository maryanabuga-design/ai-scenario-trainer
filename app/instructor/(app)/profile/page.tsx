import type { Metadata } from "next";
import { InstructorProfileView } from "@/components/InstructorProfile/InstructorProfileView";

export const metadata: Metadata = { title: "Profile and settings" };

export default function InstructorProfilePage() {
  return <InstructorProfileView />;
}
