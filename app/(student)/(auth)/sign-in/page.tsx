import type { Metadata } from "next";
import { SignInView } from "@/components/SignInView/SignInView";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return <SignInView />;
}
