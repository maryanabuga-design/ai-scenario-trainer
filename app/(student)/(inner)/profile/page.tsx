import { UserRound } from "lucide-react";
import type { Metadata } from "next";
import { BackButton } from "@/components/BackButton/BackButton";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { LogOutButton } from "./LogOutButton";
import { ResetDemoItem } from "./ResetDemoItem";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <main className="flex flex-1 flex-col gap-5 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8">
      <BackButton href="/" label="Back to Home" />
      <PageHeader title="Profile" />
      <EmptyState icon={UserRound} action={<LogOutButton />}>
        Your details, awards and settings will be here.
      </EmptyState>
      <ResetDemoItem />
    </main>
  );
}
