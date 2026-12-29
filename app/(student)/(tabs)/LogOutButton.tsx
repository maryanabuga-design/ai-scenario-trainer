"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/Button/Button";
import { logOut } from "@/lib/auth";

/** StudentGate then opens Sign in. */
export function LogOutButton() {
  return (
    <Button variant="secondary" onClick={logOut}>
      <LogOut aria-hidden size={18} strokeWidth={1.5} />
      Log out
    </Button>
  );
}
