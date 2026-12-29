"use client";

import { useStudentId } from "@/components/StudentGate/StudentGate";
import { useStudentName } from "@/lib/auth";

export function Greeting() {
  const name = useStudentName(useStudentId());
  return <p className="px-4 pt-6 text-body-lg font-medium">Hi, {name !== "loading" && name.firstName}</p>;
}
