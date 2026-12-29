import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Overview · Instructor", template: "%s · Instructor · Scenario Trainer" },
};

export default function InstructorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
