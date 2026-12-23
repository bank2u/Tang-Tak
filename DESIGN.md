---
name: Tang Tak
description: A payday countdown where the number lives inside a leaking bucket.
colors:
  ink: "#0f2340"
  sky: "#7bcbf3"
  sky-sheet: "#e2f4fd"
  yellow: "#ffd43b"
  yellow-sheet: "#fff3c4"
  orange: "#ff9b45"
  orange-sheet: "#ffe6cf"
  green: "#5fd48c"
  water: "#3aa5ea"
  plastic: "#f7fbfe"
  rim: "#1c55ab"
  coin: "#ffc928"
  error: "#a3122a"
typography:
  date:
    fontFamily: "-apple-system, BlinkMacSystemFont, Roboto, Segoe UI, Helvetica Neue, Arial, sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: 1.15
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

ถังแตก means "the bucket is broken", or broke. The bucket holds the answer: the number of days is printed on it, and its water is the time left in the cycle. The bucket never competes with the number, because it is the number's frame.

- One screen, one glance: number, then date, then everything else.
- The whole page takes the colour of the phase.
- The water level is real data, never decoration.

## Colors
Each phase floods the page with one colour. The money sheet uses a pale tint of the same colour. Everything written is ink.

| Phase | Time left | Page | Bucket |
|---|---|---|---|
| Just paid | over 66% | sky | high water, smile |
| Mid cycle | 34-66% | yellow | half full, flat mouth |
| Almost broke | 33% or less | orange | cracked, leaking, loose handle, sad |
| Payday | 0 days | green | full, coins, big smile |

**The Three Signals Rule.** A phase always shows in colour, water level and face together, so it never depends on colour alone.

## Typography
The big digits and "YAY" are drawn shapes (outlines from Lilita One) in `app.js`. They look the same on every phone and nothing downloads. All other text uses the phone's own font.

**The One Giant Rule.** Only the number is huge. The next largest text, the date, is about a fifth of its height.

## Layout
- Order: joke, bucket with number, "days until payday", date, money sheet.
- The bucket takes the height the text does not need, up to full width. It must fit 360x640 with no scrolling in every state.
- On tall phones, spare space goes above the joke and below the date. The number and date stay together.
- On a phone held sideways, the bucket is on the left and the words are on the right.

## Elevation & Depth
Flat. No shadows except the bucket's oval on the ground.

## Shapes
Soft and thick, like moulded plastic. Lines in the drawing have round ends.

## Components
- **Bucket:** one large button, with no icon or hint next to the joke. A tap changes the joke and moves the water.
- **Money:** one small text link, "Add money left", until the user taps it. Then a pale sheet at the bottom edge shows the form, or the average with an Update button. It is hidden on payday.
- **Low average:** under 50 THB a day, the sheet turns red with white text and a warning sign. This is the only strong colour besides the page itself.
- **Error:** red border and red text under the field. It clears when the user types.

## Motion
On opening, the water drains from yesterday's level to today's (0.9s, ease-out). On payday it fills, and the coins hop. A tap repeats the movement. Nothing loops, and reduced motion turns it all off.

## Do's and Don'ts
- **Do** check every change at 360x640 with "Moved from the 25th" and an error both showing.
- **Do** keep jokes about the bucket, under about 34 characters.
- **Don't** add anything that makes the number smaller.
- **Don't** use flex `gap`, `aspect-ratio`, `inset` or `dvh`: 2020 phones do not support them all.
- **Don't** add web fonts or picture files to the page. The only pictures are the home screen icons that phones require.
