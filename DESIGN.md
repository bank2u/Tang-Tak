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
  error: "#a3122a"
typography:
  date:
    fontFamily: "-apple-system, BlinkMacSystemFont, Roboto, Segoe UI, Helvetica Neue, Arial, sans-serif"
    fontSize: "42px"
    fontWeight: 800
    lineHeight: 1.1
  title:
    fontSize: "19px"
    fontWeight: 700
  label:
    fontSize: "18px"
    fontWeight: 600
  body:
    fontSize: "16px"
    fontWeight: 400
  small:
    fontSize: "14px"
    fontWeight: 400
rounded:
  control: "12px"
  sheet: "22px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    height: "48px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "48px"
---

# Design System: Tang Tak

## Overview
**Creative North Star: "The number is in the bucket."**

ถังแตก means "the bucket is broken", or broke. The bucket holds the answer: the number of days is printed on it, and its water is the time left in the cycle. The bucket is a stage: it has no face, arms or legs. A rubber duck does all the acting, beside the number and never over it.

- One screen, one glance: number, then date, then everything else.
- The whole page takes the colour of the phase.
- The water level is real data, never decoration.

## Colors
Each phase floods the page with one colour. The money sheet uses a pale tint of the same colour. Everything written is ink.

| Phase | Time left | Page | Scene |
|---|---|---|---|
| Just paid | over 66% | sky | high water; duck winks over a cold drink |
| Mid cycle | 34-66% | yellow | half full; sleepy duck leans on the lip |
| Almost broke | 33% or less | orange | cracked, loose handle; worried duck puts its hat under the leak |
| Payday | 0 days | green | full of coins; happy duck, wings up, hat full of coins |

**The Three Signals Rule.** A phase always shows in colour, water level and duck together, so it never depends on colour alone.

## Typography
The big digits and "YAY" are drawn shapes (outlines from Lilita One) in `bucket.js`. They look the same on every phone and nothing downloads. All other text uses the phone's own font.

**The One Giant Rule.** Only the number is huge. The next largest text, the date, is about a quarter of its height: big enough to be the second thing seen.

## Layout
- Order: joke, bucket with number, "days until payday", date, money sheet.
- The bucket takes the height the text does not need, up to full width. It must fit 360x640 with no scrolling in every state.
- On tall phones, spare space goes above the joke and below the date. The number and date stay together.
- On a phone held sideways, the bucket is on the left and the words are on the right.

## Elevation & Depth
Cartoon depth, no blur: each shape has a dark outline, one flat shade on the lower right and a white shine on the left.

## Shapes
Soft and thick, like a sticker. Outlines are 4 to 6 units wide in the 360x420 scene, with round ends. The number has the thickest outline.

## Components
- **Scene:** `bucket.js` draws three stacked SVG layers: back, duck, front. One large button, with no icon or hint next to the joke. A tap changes the joke and plays the duck again.
- **Duck:** a round rubber duck seen from the front, with wide-set eyes, a small soft bill and pink cheeks. Its own mark is the hat: a tiny red bucket with a wire handle. The hat does a job in each phase (worn, slipping, standing under the leak, holding coins), so keep it in every new pose. Both wings are one shape, `wing()`: turn it, never redraw or resize it. Only the face changes the mood.
- **Money:** one small text link, "Add money left", until the user taps it. Then a pale sheet at the bottom edge shows the form, or the average with an Update button. It is hidden on payday.
- **Low average:** under 50 THB a day, the sheet turns red with white text and a warning sign. This is the only strong colour besides the page itself.
- **Error:** red border and red text under the field. It clears when the user types.

## Motion
The duck floats, peeks, shivers or jumps once on opening and once per tap. Only its layer moves, by `transform`, so an old phone never redraws the picture. Nothing loops, and reduced motion turns it all off.

## Do's and Don'ts
- **Do** check every change at 360x640 with "Moved from the 25th" and an error both showing.
- **Do** put any new feeling into the duck, never on the bucket.
- **Do** keep jokes about the bucket, under about 34 characters.
- **Don't** add anything that makes the number smaller.
- **Don't** use flex `gap`, `aspect-ratio`, `inset` or `dvh`: 2020 phones do not support them all.
- **Don't** add web fonts or picture files to the page. The only pictures are the home screen icons that phones require.
