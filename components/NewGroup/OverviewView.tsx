"use client";

import { GroupOverviewView } from "@/components/GroupOverview/GroupOverviewView";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { isNewInstructor } from "@/lib/instructor-auth";
import { NewGroupView } from "./NewGroupView";

export function OverviewView() {
  const { id } = useInstructor();
  return isNewInstructor(id) ? <NewGroupView /> : <GroupOverviewView />;
}
