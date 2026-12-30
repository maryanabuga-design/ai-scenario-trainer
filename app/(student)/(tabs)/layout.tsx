import { BottomNav } from "@/components/BottomNav/BottomNav";
import { CourseSwitchProvider } from "@/components/CourseSwitch/CourseSwitch";
import { StudentGate } from "@/components/StudentGate/StudentGate";

/** The five tabs. Learning, test and exam screens live outside this group: they have no bottom navigation. */
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <StudentGate>
      <CourseSwitchProvider>
        <main className="flex flex-1 flex-col gap-5 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6">{children}</main>
        <BottomNav />
      </CourseSwitchProvider>
    </StudentGate>
  );
}
