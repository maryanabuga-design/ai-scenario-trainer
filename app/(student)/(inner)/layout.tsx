import { StudentGate } from "@/components/StudentGate/StudentGate";

/** Screens of a signed-in student without the bottom navigation. */
export default function InnerLayout({ children }: { children: React.ReactNode }) {
  return <StudentGate>{children}</StudentGate>;
}
