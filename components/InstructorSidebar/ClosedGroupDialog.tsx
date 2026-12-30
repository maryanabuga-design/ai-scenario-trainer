import { Users } from "lucide-react";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import groups from "@/content/groups.json";
import { studentCount, type InstructorGroup } from "@/lib/instructor-groups";

/** The demo has students and results for one group only. */
export function ClosedGroupDialog({ group, onClose }: { group: InstructorGroup | null; onClose: () => void }) {
  return (
    <DesktopDialog
      open={group !== null}
      onClose={onClose}
      icon={Users}
      title={group?.name ?? ""}
      text={
        group && (
          <>
            <p>{`${studentCount(group.students)} · ${group.training} · ${group.when}`}</p>
            <p className="mt-3">{`You can’t open this group in the demo: only ${groups.current.name} has students and results.`}</p>
          </>
        )
      }
      actions={<Button onClick={onClose}>{`Stay in ${groups.current.name}`}</Button>}
    />
  );
}
