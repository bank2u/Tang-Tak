---
name: Tang Tak
description: A payday countdown on a bucket, with a duck that shows the mood.
colors:
  ink: "#14264a"
  sky: "#8ad4f8"
  sky-sheet: "#e2f4fd"
  yellow: "#ffd43b"
  yellow-sheet: "#fff3c4"
  orange: "#ffa14d"
  orange-sheet: "#ffe6cf"
  green: "#5fd48c"
  bucket: "#5f97ff"
  water: "#2553d9"
  splash: "#5cc8ff"
  lip: "#ff4f64"
  duck: "#ffdd3d"
  coin: "#ffb21a"
  grip: "#ffd43b"
  focus: "#2553d9"
  error: "#a3122a"
typography:
  date:
    fontFamily: "Lilita One, drawn by letters.js"
    fontSize: "50px"
    lineHeight: 1.06
  title:
    fontFamily: "Lilita One, drawn by letters.js"
    fontSize: "20px"
  label:
    fontSize: "18px"
    fontWeight: 700
  body:
    fontFamily: "ui-rounded, -apple-system, BlinkMacSystemFont, Roboto, Segoe UI, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
  small:
    fontSize: "14px"
    fontWeight: 400
rounded:
  control: "16px"
  card: "20px"
  lip: "22px"
components:
  button-primary:
    backgroundColor: "{colors.grip}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "46px"
  button-quiet:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "46px"
---

# Design System: Tang Tak

## Overview
**Creative North Star: "The number is in the bucket."**

ถังแตก means "the bucket is broken", or broke. The bucket holds the answer: the number of days is printed on it, and its water is the time left in the cycle. The bucket is a stage: it has no face, arms or legs. A rubber duck does all the acting, beside the number and never over it.

- One screen, one glance: number, then date, then everything else.
- The whole page takes the colour of the phase.
- The water level is real data, never decoration.

## Colors
Each phase floods the page with one colour. The money card uses a pale tint of the same colour. Everything written is ink.

| Phase | Time left | Page | Scene |
|---|---|---|---|
| Just paid | over 66% | sky | high water; duck winks over a cold drink |
| Mid cycle | 34-66% | yellow | half full; sleepy duck leans on the lip |
| Almost broke | 33% or less | orange | cracked, loose handle; worried duck puts its hat under the leak |
| Payday | 0 days | green | full of coins; happy duck, wings up, hat full of coins |

**Steady mode.** An average of 50 THB a day or less while the page is sky or yellow. Only three things change: the duck (hat on straight with a chin strap, eyes open, both wings on the lip), the jokes, and the money card. The leaking bucket is not used here, because it means payday is near.

**The Three Signals Rule.** A phase always shows in colour, water level and duck together, so it never depends on colour alone.

**The Costume Rule.** A seasonal theme (`themes.js`) may repaint the bucket, swap the clouds for one quiet shape, stand one thing on the ground at each side, trim the lip, dress the duck and add jokes. It never changes the page colour, the water or the number, because those carry the countdown. One theme lasts a whole pay cycle.

**The Room Rule.** The number is still the giant, but it leaves about 35 units of bucket free at each side. Nothing else is drawn on the wall except the water, the shine and the leak. On payday the coins inside are gold on gold, so YAY stays clear.

**The Balance Rule.** The left and right side weigh the same: one thing on the ground at each side, about the same size, and a quiet symmetric shape in the page colour behind the bucket. When almost broke the duck itself is the thing on the right.

## Typography
The big digits and "YAY" are drawn shapes (outlines from Lilita One) in `bucket.js`. The date, card titles, the average and button labels use the same letters, drawn as shapes by `letters.js`. They look the same on every phone and no font downloads. The date is white with an ink outline, like the number. Everything else uses the phone's own font, rounded where the phone has one.

**The One Giant Rule.** Only the number is huge. The next largest text, the date, is about a quarter of its height: big enough to be the second thing seen.

## Layout
- Order: joke, bucket with number, "days until payday", date, money card.
- The bucket takes the height the text does not need, up to full width. It must fit 360x640 with no scrolling in every state.
- Everything keeps 20px free at the left and right edge (`--gutter` in `style.css`, 14px on screens under 360px wide). The bucket and the cards share this one value; the lip of the money form meets it too.
- On tall phones, spare space goes above the joke and below the date. The number and date stay together.
- On tall phones the bucket stays still when the money form opens: the form uses the free space below the date. Short screens have no free space, so there the bucket shrinks.
- On a phone held sideways, the bucket is on the left and the words are on the right.

## Elevation & Depth
Controls and cards have a 3px ink border and a solid ink edge of 4-5px below. A pressed button moves down onto its edge.

Cartoon depth, no blur: each shape has a dark outline, one flat shade on the lower right and a white shine on the left.

## Shapes
Soft and thick, like a sticker. Outlines are 4 to 6 units wide in the 360x420 scene, with round ends. The number has the thickest outline.

## Components
- **Scene:** `bucket.js` draws the stacked layers: back, falling coins on payday, duck, front. One large button, with no icon or hint next to the joke. A tap changes the joke and plays the duck again.
- **Duck:** a round rubber duck seen from the front, with wide-set eyes, a small soft bill and pink cheeks. Its own mark is the hat: a tiny red bucket with a wire handle. The hat does a job in each phase (worn, slipping, standing under the leak, holding coins), so keep it in every new pose. Both wings are one shape, `wing()`: turn it, never redraw or resize it. Only the face changes the mood.
- **Money:** one small text link, "Add money left", until the user taps it. Then the form pops up as a small bucket: a red lip with a yellow pin on the left and a yellow close button on the right, and the field inside. A saved average shows on a plain card with an Update button. Update opens the same form with a small "Remove" link under Save, which clears the amount at once and brings back "Add money left". It is hidden on payday.
- **Payday coins:** five coins, bigger than those in the pile, fall behind the duck into the bucket. Few and big, so each one is seen.
- **Bonus:** on payday in December and January a folded red BONUS ribbon sits under YAY, and "โบนัสออก รวยไม่ไหวแล้ว" replaces "It's payday!", a small line above a big one that is as wide as the page. It replaces instead of adding, so the day feels bigger without more on the screen. The phrase is a drawn shape too (`PHRASES` in `letters.js`). During the cycle only the jokes mention it.
- **Joke:** a white speech bubble above the scene. Its tail points to the side where the duck is: left, or right when almost broke. Lines come from `jokes.js` in random order, and none repeats until all in the phase have been shown.
- **Low average:** at 50 THB a day or less the card gets a warning sign. In steady mode it keeps its pale colour, because a red card for weeks only scolds. When almost broke it turns red with white text, the only strong colour besides the page itself.
- **Error:** red border, red focus ring and red text under the field. It clears when the user types.

## Motion
The duck floats, peeks, bobs, shivers or jumps once on opening and once per tap. On payday the coins fall with it, and the bonus phrase lands once on opening. Only small layers move, by `transform`, so an old phone never redraws the picture. The money form grows up once from its bottom edge when opened. Nothing loops, and reduced motion turns it all off.

## Do's and Don'ts
- **Do** keep the number, the field and Save visible above an open keyboard: only the bucket and the form stay (`.typing` in `style.css`).
- **Do** check every change at 360x640 with "Moved from the 25th" and an error both showing.
- **Do** put any new feeling into the duck, never on the bucket.
- **Do** keep jokes about the bucket or the duck, 34 characters or fewer.
- **Don't** add anything that makes the number smaller.
- **Don't** use flex `gap`, `aspect-ratio`, `inset` or `dvh`: 2020 phones do not support them all.
- **Don't** add web fonts or picture files to the page. The only pictures are the home screen icons that phones require.
