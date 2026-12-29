import accounts from "@/content/accounts.json";
import data from "@/content/group-students.json";

/** The students with a full profile: everyone who joined. Safe to import in server pages. */
export const profileIds = [accounts.student.id, ...data.students.filter((student) => "joinedDaysAgo" in student).map(({ id }) => id)];
