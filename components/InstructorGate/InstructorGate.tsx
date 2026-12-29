"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { InstructorSidebar } from "@/components/InstructorSidebar/InstructorSidebar";
import groups from "@/content/groups.json";
import { useInstructorAuth, useInstructorName } from "@/lib/instructor-auth";
import type { PersonName } from "@/lib/names";
import { CourseChoiceProvider } from "./CourseChoice";

type SignedInInstructor = { id: string; name: PersonName };

const InstructorContext = createContext<SignedInInstructor | null>(null);

/** The signed-in instructor. Only for screens inside InstructorGate. */
export function useInstructor() {
  const instructor = useContext(InstructorContext);
  if (!instructor) throw new Error("useInstructor is used outside InstructorGate");
  return instructor;
}

/** Designed for a desktop screen: below 1024px the page scrolls sideways instead of changing its layout. */
function InstructorApp({ id, children }: { id: string; children: ReactNode }) {
  const name = useInstructorName(id);
  if (name === "loading") return <Loading />;
  return (
    <InstructorContext value={{ id, name }}>
      <div className="flex min-h-dvh min-w-[1024px]">
        <InstructorSidebar name={`${name.firstName} ${name.lastName}`} group={groups.current.name} />
        <main className="min-w-0 flex-1 px-12 pt-10 pb-14">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-6">
            <CourseChoiceProvider>{children}</CourseChoiceProvider>
          </div>
        </main>
      </div>
    </InstructorContext>
  );
}

function Loading() {
  return (
    <p role="status" className="sr-only">
      Loading
    </p>
  );
}

/** Lets a signed-in instructor in and sends everyone else to Sign in. */
export function InstructorGate({ children }: { children: ReactNode }) {
  const auth = useInstructorAuth();
  const router = useRouter();
  const instructorId = auth === "loading" ? null : auth.instructorId;
  const signedOut = auth !== "loading" && !instructorId;

  useEffect(() => {
    if (signedOut) router.replace("/instructor/sign-in");
  }, [signedOut, router]);

  return instructorId ? <InstructorApp id={instructorId}>{children}</InstructorApp> : <Loading />;
}
