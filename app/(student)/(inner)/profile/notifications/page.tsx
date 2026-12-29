import type { Metadata } from "next";
import { NotificationSettingsView } from "@/components/ProfileView/NotificationSettingsView";

export const metadata: Metadata = { title: "Notification settings" };

export default function NotificationSettingsPage() {
  return <NotificationSettingsView />;
}
