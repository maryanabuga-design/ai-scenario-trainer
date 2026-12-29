"use client";

import { AuthScreen } from "@/components/AuthScreen/AuthScreen";
import { checkCode, sendCode, useAuth } from "@/lib/auth";
import { CodeScreen } from "./CodeScreen";

export function CodeView() {
  const auth = useAuth();
  return (
    <CodeScreen
      Frame={AuthScreen}
      signedIn={auth === "loading" ? auth : auth.studentId !== null}
      pending={auth === "loading" ? null : auth.pending}
      homeHref="/"
      signInHref="/sign-in"
      changeEmail
      sendCode={sendCode}
      checkCode={checkCode}
    />
  );
}
