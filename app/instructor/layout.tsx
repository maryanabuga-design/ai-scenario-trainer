import type { Metadata } from "next";
import { InstructorSidebar } from "@/components/InstructorSidebar/InstructorSidebar";
import accounts from "@/content/accounts.json";

export const metadata: Metadata = {
  title: { default: "Overview · Instructor", template: "%s · Instructor · Scenario Trainer" },
};

/** Designed for a desktop screen: below 1024px the page scrolls sideways instead of changing its layout. */
export default function InstructorLayout({ children }: { children: React.ReactNode }) {
  const { name, group } = accounts.instructor;
  return (
    <div className="flex min-h-dvh min-w-[1024px]">
      <InstructorSidebar name={name} group={group} />
      <main className="min-w-0 flex-1 px-12 pt-10 pb-14">
        <div className="mx-auto flex max-w-[1080px] flex-col gap-7">{children}</div>
      </main>
    </div>
  );
}
