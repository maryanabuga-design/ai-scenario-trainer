# Content gaps

Nothing is missing: every lesson, quiz, scenario, topic test and the final exam is complete. `lib/content.test.ts` compares this table with the files in `content/`: update it when content is added or removed.

| Topic | Lesson texts missing | Quiz questions missing | Scenarios to finish | Test questions missing |
|---|---|---|---|---|
| Evacuation | 0 of 4 | 0 | 0 of 3 | 0 of 20 |
| Calling for help and handover | 0 of 2 | 0 | 0 of 1 | 0 of 20 |
| First aid | 0 of 4 | 0 | 0 of 1 | 0 of 20 |
| Flood | 0 of 7 | 0 | 0 of 1 | 0 of 20 |
| Electrical hazards at work | 0 of 3 | 0 | 0 of 1 | 0 of 20 |
| Working near panels and cables | 0 of 4 | 0 | 0 of 1 | 0 of 20 |
| If someone gets a shock | 0 of 3 | 0 | 0 of 1 | 0 of 20 |
| Ladders and step stools | 0 of 3 | 0 | 0 of 1 | 0 of 20 |
| Platforms and scaffolds | 0 of 3 | 0 | 0 of 1 | 0 of 20 |
| Fall protection | 0 of 3 | 0 | 0 of 1 | 0 of 20 |
| Labels and safety sheets | 0 of 4 | 0 | 0 of 1 | 0 of 20 |
| Storage and handling | 0 of 4 | 0 | 0 of 1 | 0 of 20 |
| Protective equipment | 0 of 3 | 0 | 0 of 1 | 0 of 20 |
| Spills and first steps | 0 of 3 | 0 | 0 of 1 | 0 of 20 |
| **All topics** | 0 of 50 | 0 | 0 of 16 | 0 of 280 |

Final exam questions missing: 0 of 60.

## Where the content comes from
- Fire safety and parts of Electrical safety: the design screens and the two training guides in `content/sources/`.
- Everything else: the approved texts in `content/sources/approved/`.
- New texts must come from an approved source and be reviewed by the owner before they are added.
- Approved texts that fill the gaps above (lessons, quiz and test questions, final exam questions and scenarios) are in `content/sources/approved/`. They are not yet in the course files; the table above counts what is still missing from `content/`.

## How the approved texts were added
- The wording is the same. What was already in the course files did not change; the new questions come after it.
- In the source files the right option is nearly always the second one. The options are in a mixed order in the course files, so the place does not give the answer away. The options of "put in order" questions are mixed too.
- "True or false: …" became a true/false question without these words.
- In a scenario step the question is separate from the situation. Steps without a question ask "What do you do?".
- "Match the colour to its meaning (order: yellow, red, blue)" became "Match each colour to its meaning, in this order: yellow, red, blue."
- Scenarios without linked lessons in the source are linked to the lessons of their topic. "Water rising outside the office" is linked to the first three Flood lessons.
- The ids stayed the same, so saved progress still fits. In Working at height and Hazardous substances they are neutral, for example `ladders-lesson-1`.

## Where the design screens disagree
- **Lessons in Electrical safety:** the student screens show 3, 4 and 3 lessons per topic, the instructor screens 4, 3 and 3. The content uses 3, 4 and 3, because those lessons have names. The instructor screens will show the real numbers.
- **Reading time of Calling for help and handover:** Materials shows 2 min for the topic, the topic screen 2 min for each of its two lessons. The content uses 1 min each, which matches the 20 min of the course.
