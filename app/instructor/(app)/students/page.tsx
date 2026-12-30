import type { Metadata } from "next";
import { StudentsView } from "@/components/StudentsView/StudentsView";

export const metadata: Metadata = { title: "Students" };

export default function StudentsPage() {
  return <StudentsView />;
}
