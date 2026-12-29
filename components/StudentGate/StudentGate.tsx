"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { HomeSkeleton } from "@/components/HomeSkeleton/HomeSkeleton";
import { Splash } from "@/components/Splash/Splash";
import { useAuth } from "@/lib/auth";
import { hasLaunched, markLaunched } from "@/lib/launch";

const SPLASH_MS = 1200;

const StudentContext = createContext<string | null>(null);

/** The id of the signed-in student. Only for screens inside StudentGate. */
export function useStudentId() {
  const id = useContext(StudentContext);
  if (!id) throw new Error("useStudentId is used outside StudentGate");
  return id;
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
    if (!signedOut) return;
    const timer = setTimeout(() => {
      markLaunched();
      router.replace("/sign-in");
    }, splash ? SPLASH_MS : 0);
    return () => clearTimeout(timer);
  }, [signedOut, splash, router]);

  function opened() {
    markLaunched();
    setSplash(false);
  }

  if (!studentId) return splash ? <Splash /> : <HomeSkeleton />;
  return (
    <StudentContext value={studentId}>
      {splash && <Splash onOpened={opened} />}
      <div inert={splash} className="flex flex-1 flex-col">
        {children}
      </div>
    </StudentContext>
  );
}
