import type { Metadata } from "next";
import { EditProfileView } from "@/components/ProfileView/EditProfileView";

export const metadata: Metadata = { title: "Edit details" };

export default function EditProfilePage() {
  return <EditProfileView />;
}
