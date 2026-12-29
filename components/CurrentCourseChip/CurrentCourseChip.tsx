"use client";

import { CourseChip } from "@/components/CourseChip/CourseChip";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { findCourse } from "@/lib/content";

export function CurrentCourseChip() {
  const { courseId } = useStudent().progress;
  return <CourseChip course={courseId}>{findCourse(courseId)?.title ?? ""}</CourseChip>;
}
