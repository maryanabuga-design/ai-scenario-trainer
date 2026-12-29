import { House } from "lucide-react";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Greeting } from "./Greeting";
import { LogOutButton } from "./LogOutButton";

export default function HomePage() {
  return (
    <>
      <Greeting />
      <PageHeader title="What will you practise today?" />
      <EmptyState icon={House} action={<LogOutButton />}>
        Your course and your next task will be here.
      </EmptyState>
    </>
  );
}
