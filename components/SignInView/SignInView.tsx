"use client";

import { AuthScreen } from "@/components/AuthScreen/AuthScreen";
import { DEMO_EMAIL, sendCode, useAuth } from "@/lib/auth";
import { SignInScreen } from "./SignInScreen";

const home = { href: "/", codeHref: "/sign-in/code" };

export function SignInView() {
  const auth = useAuth();
  return (
    <SignInScreen
      Frame={AuthScreen}
      signedIn={auth !== "loading" && auth.studentId !== null}
      home={home}
      label="Email"
      whoAdds="your instructor or admin"
      accountEmail={DEMO_EMAIL}
      sendCode={sendCode}
    />
  );
}
