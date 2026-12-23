---
name: theme
description: Add, remove, change or schedule the seasonal themes of Tang Tak (Christmas, New Year, Songkran, summer, rain and so on), the calendar that picks them, and the BONUS flag. Use it for any request about festivals, seasons, costumes for the duck, bucket colours or special months, also in Thai, such as "เพิ่มธีม", "ลบธีม", "ธีมลอยกระทง", "หน้าฝน", "สุ่มธีม", "โบนัส", even when the word theme is not used.
---

# Tang Tak themes

Everything is in `themes.js`: `LIST` has the themes, `CALENDAR` says which payday month wears which, `BONUS` is the flag. The app, the preview page and the tests all read that file, so a theme never needs a change anywhere else. If you find yourself editing `app.js` or `sw.js` for one theme, stop: the idea does not fit the system, so talk to the user first.

## What a theme may touch, and why

| May change | Must stay |
|---|---|
| Bucket paint, form lip and button (`colors`) | Page colour: it tells the phase |
| Sky behind the bucket (`sky`) | Water level and water colour: it is the time left |
| Costume on the duck (`behind`, `face`) | The number: it is the answer people open the app for |
| Extra jokes (`jokes`) | The duck's red bucket hat, eyes and brows: they are its identity and mood |

No picture files, fonts or endless motion. Shapes cost about 0.3-0.5 KB per theme; one picture costs more than the whole app.

## Add a theme

1. Read one existing theme in `LIST` that is close to the idea, and `DUCK.md` for the character.
2. Add the entry. The name is lowercase letters or digits.
   - `label`: the Thai name that preview.html shows.
   - `colors`: all seven keys. `lip` and `button` carry dark ink text, so keep them light. `wall` must stand out from the blue water. Do not give `lip`, `button` and `grip` the same colour, or the form turns into one blob.
   - `sky(pen)`: the scene is 360x420 and the bucket covers most of it. The handle runs from 36,104 up over the middle and down to 324,104, and cuts through anything it meets. Safe places are the two top corners (x under 45 or over 315, y 10 to 60), and a thin strip down each side (x under 25 or over 338, y above 270 on the right, because the sad duck stands below that). Payday months 12 and 01 have the BONUS flag in the top right corner, so leave that free there. In landscape the speech bubble is just above y 0.
   - `behind(pen)`: the head top is at 0,-90. In two of the four phases only the part above y -40 shows, so the costume must work around the head. The hat covers x -30 to 30 above y -80. When the user is almost broke the duck is small, with the leak on its left, so use one bold shape with its own colour: thin or orange tubes read as straws, and round brown ones as bear ears.
   - `face(pen)`: drawn under the eyes (x -28 and 28, y -48) and bill (0,-45). Stay off those.
   - `jokes`: 8 or more, 34 characters or fewer, simple English, about the bucket or the duck. Every phase tells them, so they must fit a full and an empty bucket. Never joke that the user is poor.
3. Put the name in `CALENDAR`.
4. Check it (below).

## Remove a theme

Delete its entry in `LIST` and its name in `CALENDAR`. An empty list is not allowed: delete the month instead, and that cycle is plain. Nothing is saved on phones, so there is nothing to clean up.

To rest a theme for a year, take it out of `CALENDAR` only. To switch everything off, set `LIVE` to `false`.

## Schedule

The key is the month of the payday, and the cycle starts the day after the payday before it: `'04'` is about 26 March to 25 April. So a festival after the 25th belongs to the next month: 31 October is in `'11'`. When 25 December is a weekend, payday comes earlier and Christmas Day itself falls in `'01'`.

Several names in a month mean a pick for each year, the same on every phone: `'08': ['plain', 'rain', 'space']`. Write a name twice to make it twice as likely. Changing the list of the running cycle can change what people see in the middle of it, so change future months when you can.

Festivals that move (Lunar New Year, Loy Krathong) can fall in a neighbouring cycle. Check the date for the coming year before you tell the user which cycle it is in.

## Check

```bash
node --test tests/themes.test.js
```

```bash
node tests/app.e2e.js
```

```bash
node .claude/skills/theme/scripts/sheet.js themes.png christmas
```

The last one draws the theme in all four phases. Save the picture outside the repository, open it and look: tests cannot see an ugly costume. Check that the number is still the first thing you see, the duck's mood is clear, nothing in the sky is cut in half by the handle, and the form is readable. Show the picture to the user before you call it done.
