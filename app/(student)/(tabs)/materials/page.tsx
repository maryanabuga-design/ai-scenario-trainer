import type { Metadata } from "next";
import { MaterialsView } from "@/components/MaterialsView/MaterialsView";

export const metadata: Metadata = { title: "Materials" };

export default function MaterialsPage() {
  return <MaterialsView />;
}
