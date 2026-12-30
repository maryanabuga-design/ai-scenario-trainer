"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/Button/Button";
import { openMovedTraining } from "@/lib/auth";

export function OpenTrainingButton() {
  const router = useRouter();
  return (
    <Button
      wide
      onClick={() => {
        openMovedTraining();
        router.replace("/");
      }}
    >
      Open my training
    </Button>
  );
}
