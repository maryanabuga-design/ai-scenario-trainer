export const courseLooks = {
  fire: "bg-course-fire-bg text-course-fire-text",
  electrical: "bg-course-electrical-bg text-course-electrical-text",
  height: "bg-course-height-bg text-course-height-text",
  hazardous: "bg-course-hazardous-bg text-course-hazardous-text",
};

export type CourseAccent = keyof typeof courseLooks;

export function CourseChip({ course, children }: { course: CourseAccent; children: string }) {
  return (
    <span className={`inline-flex h-6.5 items-center rounded-tile px-2.5 text-caption font-semibold whitespace-nowrap ${courseLooks[course]}`}>
      {children}
    </span>
  );
}
