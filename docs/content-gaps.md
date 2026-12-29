# Content gaps

What is still to be written for the training. `lib/content.test.ts` compares the numbers with the files in `content/`: update this table when content is added.

| Topic | Lesson texts missing | Quiz questions missing | Scenarios to finish | Test questions missing |
|---|---|---|---|---|
| Evacuation | 0 of 4 | 4 | 2 of 3 | 4 of 20 |
| Calling for help and handover | 0 of 2 | 4 | 1 of 1 | 20 of 20 |
| First aid | 0 of 4 | 9 | 1 of 1 | 18 of 20 |
| Flood | 0 of 7 | 21 | 1 of 1 | 18 of 20 |
| Electrical hazards at work | 3 of 3 | 15 | 1 of 1 | 20 of 20 |
| Working near panels and cables | 3 of 4 | 18 | 1 of 1 | 20 of 20 |
| If someone gets a shock | 3 of 3 | 14 | 1 of 1 | 20 of 20 |
| Ladders and step stools | 3 of 3 | 15 | 1 of 1 | 20 of 20 |
| Platforms and scaffolds | 3 of 3 | 15 | 1 of 1 | 20 of 20 |
| Fall protection | 3 of 3 | 15 | 1 of 1 | 20 of 20 |
| Labels and safety sheets | 4 of 4 | 20 | 1 of 1 | 20 of 20 |
| Storage and handling | 4 of 4 | 20 | 1 of 1 | 20 of 20 |
| Protective equipment | 3 of 3 | 15 | 1 of 1 | 20 of 20 |
| Spills and first steps | 3 of 3 | 15 | 1 of 1 | 20 of 20 |
| **All topics** | 32 of 50 | 200 | 15 of 16 | 260 of 280 |

Final exam questions missing: 59 of 60.

## How a gap looks in the files
- A lesson without a name has `"title": null`; without a text its `sections` are empty. `quizLength` is the planned number of questions, `quiz` holds the ones that exist.
- A scenario without a name has `"title": null`. `stepCount` is the planned number of steps, `steps` holds the ones that exist.
- Working at height and Hazardous substances have no lesson names, scenario names or course descriptions in the design yet.

## Where the existing content comes from
- Fire safety: the design screens and the two training guides in `content/sources/`.
- Electrical safety: the design screens.
- New texts must come from an approved source and be reviewed by the owner before they are added.
- Approved texts that fill the gaps above (lessons, quiz and test questions, final exam questions and scenarios) are in `content/sources/approved/`. They are not yet in the course files; the table above counts what is still missing from `content/`.

## Where the design screens disagree
- **Lessons in Electrical safety:** the student screens show 3, 4 and 3 lessons per topic, the instructor screens 4, 3 and 3. The content uses 3, 4 and 3, because those lessons have names. The instructor screens will show the real numbers.
- **Reading time of Calling for help and handover:** Materials shows 2 min for the topic, the topic screen 2 min for each of its two lessons. The content uses 1 min each, which matches the 20 min of the course.
