# Check-In

A calm place for teens to vent, or try something that helps, made by a student-run
organization. Check-In has no AI at runtime: every reply and every exercise is written
by a person and lives in plain JSON files under `content/`. There are no accounts, no
backend and no analytics. Everything stays on the phone.

> Check-In is not therapy and not a crisis service. The "Need help now?" button on
> every screen opens 988, the Crisis Text Line and 911.

## Run it

You need Node 20 or newer.

```bash
npm install
```

```bash
npx expo start
```

Then press `w` for the web, `i` for the iOS simulator, `a` for the Android emulator, or
scan the QR code with Expo Go on a phone.

Useful commands:

| Command                    | What it does                                  |
| -------------------------- | --------------------------------------------- |
| `npm test`                 | Runs every test, including the content checks |
| `npm run validate-content` | Checks only the files in `content/`           |
| `npm run typecheck`        | TypeScript check                              |
| `npm run format`           | Formats everything with Prettier              |

In development there's a hidden style guide at `/dev/styleguide` (open
`http://localhost:8081/dev/styleguide` on the web). Development builds also show a
"Draft content" tag on anything not yet reviewed.

## Editing content (no coding needed)

Everything the app says lives in `content/`:

```
content/
  copy/en.json               every button, heading and sentence in the app
  situations.json            the chips on "What's it about?"
  vent/responses.json        the replies in Vent mode
  exercises/*.json           one file per exercise
  safety/resources.json      crisis lines (988, 741741, 911), the one place numbers live
  safety/crisis-phrases.json words that pause Vent and show help (needs professional review)
```

A few rules for every file:

- It's JSON. Text goes in "double quotes", and items in a list are separated by commas,
  with no comma after the last one. A missing comma is the most common mistake.
- ids are lowercase words joined by dashes, like `school-stress`. Once a version has
  shipped, don't rename an id: people's saved history points at it.
- Write like a kind older friend. Short, plain, no exclamation marks. Don't diagnose,
  and don't promise outcomes.
- New content starts as `"reviewStatus": "draft"` and `"reviewedBy": null`. Only switch
  to `"reviewed"` (and fill in `reviewedBy`) after a professional has signed off.

After editing, run `npm run validate-content`. If something is wrong it tells you the
file, the field and what it expected. In the running dev app, the same problems
show up in a red panel at the bottom of the screen, and the rest of the app keeps
working.

### Add a situation

Open `content/situations.json` and copy one block inside `"situations"`:

```json
{
  "id": "breakup",
  "label": "A breakup",
  "description": "Someone you cared about, and now it's over.",
  "reviewStatus": "draft",
  "reviewedBy": null
}
```

It shows up as a new chip right away. To make Vent replies or exercises favor it, add
`"breakup"` to their `tags` (replies) or `situations` (exercises).

### Add a vent reply

Open `content/vent/responses.json` and add a block inside `"responses"`:

```json
{
  "id": "val-20",
  "text": "of course that hurt. it would hurt anyone.",
  "tone": "validate",
  "tags": ["friends", "breakup"]
}
```

- `tone` is one of four. `acknowledge` names that it's hard ("that's a lot."). `validate`
  says the feeling makes sense. `stay-with-you` says they're not alone right now.
  `invite-more` gently asks to hear more ("what happened after that?").
  The app rotates tones so it doesn't sound like a script, and it doesn't repeat a
  reply until it has used all of them.
- `tags` is optional. Use `[]` for a reply that fits anything. A reply tagged with a
  situation is preferred when someone picked that situation, and isn't used for other
  situations.
- Keep ids unique. The pattern is `ack-`, `val-`, `stay-` or `ask-` plus a number.
- Replies never give advice and never ask about safety. If someone writes something on
  the crisis list, the app pauses Vent and shows help itself.

### Add an exercise

Make a new file in `content/exercises/`, named after its id, for example
`content/exercises/shoulder-drop.json`. The easiest start is to copy an existing file.
It appears in the app automatically.

```json
{
  "id": "shoulder-drop",
  "title": "Drop your shoulders",
  "summary": "Notice where you're holding on, and let it go a little.",
  "type": "grounding",
  "durationMin": 1,
  "situations": ["school-stress", "anxious"],
  "minHeaviness": 1,
  "maxHeaviness": 4,
  "steps": [
    { "type": "text", "title": "Drop your shoulders", "body": "Sit or stand however is comfortable." },
    { "type": "timer", "body": "Lift your shoulders up to your ears. Hold them there.", "seconds": 5 },
    { "type": "timer", "body": "Now let them drop. Feel the weight go.", "seconds": 10 },
    {
      "type": "breath",
      "visual": "heart",
      "cycles": 3,
      "phases": [
        { "kind": "in", "seconds": 4 },
        { "kind": "out", "seconds": 6 }
      ]
    }
  ],
  "reviewStatus": "draft",
  "reviewedBy": null,
  "sources": []
}
```

The fields:

- `type`: `breathing`, `grounding`, `music`, `art` or `thinking`.
- `approach` (optional): a short tag like `"CBT"` or `"DBT"`.
- `situations`: situation ids this helps with, or `["any"]`.
- `minHeaviness` and `maxHeaviness` (1 to 5): only suggested when the "How heavy does
  it feel?" answer is in this range.
- `hiddenInProduction` (optional): `true` keeps a placeholder visible only in
  development.
- `sources`: citations for the technique, for reviewers.

The step types, which run in order:

| `type`   | What it shows                               | Fields                                                        |
| -------- | ------------------------------------------- | ------------------------------------------------------------- |
| `text`   | Words and a Next button                     | `body`, optional `title`, optional `audio`                    |
| `prompt` | A question, with optional tap-to-count dots | `title`, optional `body`, optional `count` (1–10)             |
| `timer`  | Counts down by itself, then moves on        | `body`, `seconds` (3–600)                                     |
| `breath` | A guided breathing pattern                  | `visual` (`box` or `heart`), `phases`, `cycles`, `phaseAudio` |
| `audio`  | Plays a recording, with words on screen     | `file`, `body`                                                |

In a `breath` step, each phase has a `kind` (`in`, `hold`, `out` or `rest`) and
`seconds`. A phase can also have a `label`, which replaces the default "breathe in",
"hold" and so on.

How suggestions are picked: a matching situation counts most, then the heaviness
range. When it feels heavy (4 or 5), short breathing and grounding exercises get a
boost. The rules are in `src/lib/match.ts`.

### Add a voice recording

Put audio files in `assets/audio/<exercise-id>/`, then name them in the exercise:
`"audio": "shoulder-drop/intro.m4a"` on a step, or
`"phaseAudio": { "in": "...", "out": "..." }` on a breath step. If a file isn't there
yet, the exercise still runs with on-screen text and haptics. See
`assets/audio/README.md`.

### Change the app's words

Every sentence in the interface is in `content/copy/en.json`, grouped by screen. Change
the text, not the keys (the names on the left). Words in curly braces, like `{name}` or
`{n}`, are filled in by the app, so leave them as they are.

### Safety files: be careful

- `content/safety/resources.json` holds the crisis numbers. Every "Need help now?" sheet
  reads from it.
- `content/safety/crisis-phrases.json` is the list that pauses Vent. It's a starting
  draft and **must be reviewed by a mental health professional** before launch. Matching
  ignores case and apostrophes, and only matches whole words. Tests in
  `src/lib/__tests__/crisis.test.ts` cover phrases that must match and everyday idioms
  that must not ("this homework is killing me"). Add to both lists when you change it.

## Project layout

```
app/              screens (Expo Router: one file per route)
src/features/     each flow: onboarding, home, check-in, vent, therapy, exercise player, saved, settings
src/components/   shared pieces: Screen, Button, Chip, Sheet, HeartMark, the help button
src/theme/        colors, type, spacing, motion (design tokens)
src/lib/          content loading and validation, matching, crisis detection, storage
content/          everything the app says (see above)
assets/           fonts, icons, audio
website/          the organization's website (plain HTML, see website/README.md)
```

## Notes

- The app icon and splash are stand-ins built from the heart mark. Swap
  `assets/images/*` when the real logo is ready.
- Display type is Fraunces with its "soft" setting fixed in place. The static font files
  in `assets/fonts/` are made by `scripts/build-fraunces-soft.py` (SIL Open Font
  License, see `assets/fonts/OFL-Fraunces.txt`). Body type is Figtree.
- Everything respects the system Reduce Motion setting. Movement turns into plain fades,
  and the breathing guides fill and empty instead of moving.
- Storage is AsyncStorage on the device only. Settings → "Delete everything" removes it
  all.
