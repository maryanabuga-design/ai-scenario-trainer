"use client";

import { Clock } from "lucide-react";
import { useCallback, useState } from "react";
import { BottomSheet } from "@/components/BottomSheet/BottomSheet";
import { Button } from "@/components/Button/Button";
import { Dialog } from "@/components/Dialog/Dialog";
import { OptionCard } from "@/components/OptionCard/OptionCard";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";

const options = ["Go outside to check how deep it is", "Move to an upper floor with your colleagues"];
const things = ["Your phone", "Your laptop and files"];

/** The components that need a tap to be seen. */
export function LiveSamples() {
  const [answer, setAnswer] = useState(0);
  const [taken, setTaken] = useState(["Your phone"]);
  const [layer, setLayer] = useState<"sheet" | "dialog" | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const close = () => setLayer(null);
  const closeToast = useCallback(() => setToast(null), []);

  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="text-heading">Options before Check</h2>
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2 text-body">Water starts coming in under the door. What do you do?</legend>
          {options.map((text, index) => (
            <OptionCard
              key={text}
              name="sample-answer"
              letter={"AB"[index]}
              text={text}
              checked={answer === index}
              onChange={() => setAnswer(index)}
            />
          ))}
        </fieldset>
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2 text-body">Before you go upstairs, what do you take with you?</legend>
          {things.map((text) => (
            <OptionCard
              key={text}
              type="checkbox"
              name="sample-things"
              text={text}
              checked={taken.includes(text)}
              onChange={(checked) => setTaken(checked ? [...taken, text] : taken.filter((item) => item !== text))}
            />
          ))}
        </fieldset>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-heading">Layers</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setLayer("sheet")}>
            Open a sheet
          </Button>
          <Button variant="secondary" onClick={() => setLayer("dialog")}>
            Open a dialog
          </Button>
          <Button
            variant="secondary"
            onClick={() => setToast({ title: "Switched to Electrical safety", detail: "The whole app shows it now." })}
          >
            Show a toast
          </Button>
        </div>
      </section>
      <BottomSheet open={layer === "sheet"} onClose={close} title="Continue the quiz?">
        <p className="text-body text-text-secondary">You left the quiz before the end. Your answers so far are saved.</p>
        <Button wide onClick={close}>
          Continue from question 3
        </Button>
        <Button wide variant="outline" onClick={close}>
          Start over
        </Button>
      </BottomSheet>
      <Dialog
        open={layer === "dialog"}
        onClose={close}
        icon={Clock}
        title="Leave the exam?"
        actions={
          <>
            <Button wide onClick={close}>
              Keep going
            </Button>
            <Button wide variant="secondary" onClick={close}>
              Leave and end attempt
            </Button>
          </>
        }
      >
        If you leave now, this attempt ends and your answers will not be saved.
      </Dialog>
      <Toast message={toast} onClose={closeToast} />
    </>
  );
}
