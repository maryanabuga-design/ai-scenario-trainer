"use client";

import type { AuthScreenProps } from "@/components/AuthScreen/AuthScreen";
import { CodeScreen } from "@/components/CodeView/CodeScreen";
import { SignInScreen } from "@/components/SignInView/SignInScreen";
import { checkInstructorCode, INSTRUCTOR_EMAIL, sendInstructorCode, useInstructorAuth } from "@/lib/instructor-auth";
import { InstructorAuthScreen } from "./InstructorAuthScreen";

const home = { href: "/instructor", codeHref: "/instructor/sign-in/code" };

const SignInFrame = (props: AuthScreenProps) => <InstructorAuthScreen picture="signIn" {...props} />;
const CodeFrame = (props: AuthScreenProps) => <InstructorAuthScreen picture="code" {...props} />;

export function InstructorSignInView() {
  const auth = useInstructorAuth();
  return (
    <SignInScreen
      Frame={SignInFrame}
      signedIn={auth !== "loading" && auth.instructorId !== null}
      home={home}
      label="Work email"
      whoAdds="your admin"
      accountEmail={INSTRUCTOR_EMAIL}
      sendCode={sendInstructorCode}
    />
  );
}

export function InstructorCodeView() {
  const auth = useInstructorAuth();
  return (
    <CodeScreen
      Frame={CodeFrame}
      signedIn={auth === "loading" ? auth : auth.instructorId !== null}
      pending={auth === "loading" ? null : auth.pending}
      homeHref={home.href}
      signInHref="/instructor/sign-in"
      sendCode={sendInstructorCode}
      checkCode={checkInstructorCode}
    />
  );
}
