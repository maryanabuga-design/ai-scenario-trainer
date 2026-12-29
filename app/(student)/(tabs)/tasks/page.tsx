import type { Metadata } from "next";
import { TasksView } from "@/components/TasksView/TasksView";

export const metadata: Metadata = { title: "Your tasks" };

export default function TasksPage() {
  return <TasksView />;
}
