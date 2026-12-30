import groups from "@/content/groups.json";
import { deadlineDay, formatDay } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { isNewInstructor } from "@/lib/instructor-auth";

export type InstructorGroup = {
  id: string;
  name: string;
  students: number;
  training: string;
  /** "finish by 31 Dec" or "starts 6 Jan" */
  when: string;
  addedOn: string;
  picture: string;
  /** The group the app shows. The other ones have no students and results in the demo. */
  open: boolean;
};

const day = (date: string) => formatDay(new Date(date).getTime());

/** The groups the admin gave to the instructor. A new instructor has one, since today. */
export function instructorGroups(instructorId: string, students: number): InstructorGroup[] {
  const isNew = isNewInstructor(instructorId);
  const { name, training, addedOn, picture } = groups.current;
  const open = { id: "current", name, training, picture, students, when: `finish by ${deadlineDay()}`, addedOn: isNew ? formatDay(demoNow()) : day(addedOn), open: true };
  if (isNew) return [open];
  return [
    open,
    ...groups.others.map(({ start, finish, addedOn: added, ...group }) => ({ ...group, when: start ? `starts ${start}` : `finish by ${finish}`, addedOn: day(added), open: false })),
  ];
}

export const studentCount = (count: number) => (count === 0 ? "No students yet" : `${count} ${count === 1 ? "student" : "students"}`);
