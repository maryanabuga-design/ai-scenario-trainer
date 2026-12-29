import type { Metadata } from "next";
import { InstructorDetailsView } from "@/components/InstructorAuth/InstructorDetailsView";

export const metadata: Metadata = { title: "Check your details" };

export default function InstructorDetailsPage() {
  return <InstructorDetailsView />;
}
