import { Select } from "@/components/Select/Select";
import { courses, findTopic, type Place } from "@/lib/content";
import { topicOfPlace } from "@/lib/content-drafts";

/** The topic and, for a quiz, the lesson of a question. */
export function PlaceFields({ place, onChange }: { place: Place; onChange: (place: Place) => void }) {
  const topic = topicOfPlace(place);
  const inQuiz = place.kind === "quiz";
  return (
    <div className="grid grid-cols-2 items-start gap-3">
      <Select
        label="Topic"
        placeholder="Choose a topic"
        value={topic?.id ?? null}
        options={courses.flatMap((course) => course.topics.map(({ id, title }) => ({ value: id, label: title, text: course.title })))}
        onChoose={(id) => id !== topic?.id && onChange(inQuiz ? { kind: "quiz", id: findTopic(id)!.lessons[0].id } : { ...place, id })}
      />
      {inQuiz && (
        <Select
          label="Lesson"
          placeholder="Choose a lesson"
          value={place.id}
          options={(topic?.lessons ?? []).map(({ id, title }) => ({ value: id, label: title }))}
          onChoose={(id) => onChange({ kind: "quiz", id })}
        />
      )}
    </div>
  );
}
