"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Course } from "@/lib/content";

export type StudentsFilter = "all" | "attention" | "onTrack" | "finished" | "certified" | "notStarted" | "notJoined";

type Choice = {
  /** Undefined: all courses. */
  course?: Course;
  setCourse: (course?: Course) => void;
  /** The filter on the Students page: other pages can open it with one. */
  studentsFilter: StudentsFilter;
  setStudentsFilter: (filter: StudentsFilter) => void;
};

const ChoiceContext = createContext<Choice | null>(null);

/** The chosen course is the same on every instructor page, until the page is loaded again. */
export function CourseChoiceProvider({ children }: { children: ReactNode }) {
  const [course, setCourse] = useState<Course>();
  const [studentsFilter, setStudentsFilter] = useState<StudentsFilter>("all");
  const value = useMemo(() => ({ course, setCourse, studentsFilter, setStudentsFilter }), [course, studentsFilter]);
  return <ChoiceContext value={value}>{children}</ChoiceContext>;
}

export function useCourseChoice() {
  const choice = useContext(ChoiceContext);
  if (!choice) throw new Error("useCourseChoice is used outside InstructorGate");
  return choice;
}
