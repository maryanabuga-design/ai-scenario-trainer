import { InstructorGate } from "@/components/InstructorGate/InstructorGate";

/** Screens of a signed-in instructor, with the sidebar. */
export default function InstructorAppLayout({ children }: { children: React.ReactNode }) {
  return <InstructorGate>{children}</InstructorGate>;
}
