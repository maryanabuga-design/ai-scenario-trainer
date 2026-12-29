"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { HomeSkeleton } from "@/components/HomeSkeleton/HomeSkeleton";
import { Splash } from "@/components/Splash/Splash";
import { useAuth, useStudentName, type StudentName } from "@/lib/auth";
import { hasLaunched, markLaunched } from "@/lib/launch";
import type { StudentProgress } from "@/lib/progress";
import { useProgress } from "@/lib/progress-store";

const SPLASH_MS = 1200;

type SignedInStudent = { id: string; name: StudentName; progress: StudentProgress };

const StudentContext = createContext<SignedInStudent | null>(null);

/** The signed-in student. Only for screens inside StudentGate. */
export function useStudent() {
  const student = useContext(StudentContext);
  if (!student) throw new Error("useStudent is used outside StudentGate");
  return student;
}

function StudentProvider({ id, children }: { id: string; children: ReactNode }) {
  const name = useStudentName(id);
  const progress = useProgress(id);
  if (name === "loading" || progress === "loading") return <HomeSkeleton />;
  return <StudentContext value={{ id, name, progress }}>{children}</StudentContext>;
}

/** Lets a signed-in student in and sends everyone else to Sign in. Opening the app at Home shows the splash. */
export function StudentGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [splash, setSplash] = useState(() => pathname === "/" && !hasLaunched());
  const studentId = auth === "loading" ? null : auth.studentId;
  const signedOut = auth !== "loading" && !studentId;

  useEffect(() => {
    // the app was opened on another page: no splash when the student goes to Home
    if (!splash) markLaunched();
  }, [splash]);

  useEffect(() => {
    if (!signedOut) return;
    const timer = setTimeout(() => {
      markLaunched();
      router.replace("/sign-in");
    }, splash ? SPLASH_MS : 0);
    return () => clearTimeout(timer);
  }, [signedOut, splash, router]);

  if (!studentId) return splash ? <Splash /> : <HomeSkeleton />;
  return (
    <>
      {splash && <Splash onOpened={() => setSplash(false)} />}
      <div inert={splash} className="flex flex-1 flex-col">
        <StudentProvider id={studentId}>{children}</StudentProvider>
      </div>
    </>
  );
}
