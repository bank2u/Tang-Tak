# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Static HTML/CSS and ES5 JavaScript, installable as a PWA. No framework, no build step, no web fonts. Pinned by the requirements.

## Users
People in Thailand whose salary arrives on the 25th of every month. They open the app for a second or two, on a phone, often an older one, to answer one question: how many days until the money comes?

## Product Purpose
Show the number of days until payday within one second of opening. Success is that the user has the answer before they have to read, tap or scroll.

## Positioning
It knows when the money really arrives: if the 25th is a weekend or a Thai bank holiday, it counts to the working day before.

## Operating Context
Opened briefly, many times a month, indoors and outdoors, sometimes offline. The name is the Thai idiom ถังแตก, "the bucket is broken", meaning broke.

## Capabilities and Constraints
- Counts in Thailand time (UTC+7) and changes at midnight. Payday itself shows a celebration: coins fall into the bucket, and in December and January "โบนัสออก รวยไม่ไหวแล้ว" takes the place of "It's payday!"; the next day starts a new cycle.
- Shows "Moved from the 25th" when payday moves. If a year has no holiday data, it checks weekends only and says so.
- Optional balance, hidden behind one text link until the user asks for it. An average of 50 THB a day or less is shown as a warning. Average per day = amount / days from the entry date to payday, rounded down to whole baht. It stays fixed until the user updates it, is stored on the device only, is hidden on payday, and is cleared when a new cycle starts.
- **Steady mode:** when that average is low in the first two phases, the duck stops celebrating or dozing and turns calm and determined, with its own lines and no spending jokes. The page colour, water and number still show time only. In the last phase the worried duck already fits, so nothing changes. With no balance entered, the mood follows time alone. A new amount above the limit ends it at once.
- Works on a 2020 phone. Total size under 200 KB. Fits 360x640 without scrolling.
- If the device cannot save data or run a PWA, the app still works as a web page.
- Out of scope for v1: custom payday, several pay cycles, expense tracking, notifications, widgets, image sharing, accounts.
- Holiday data must be updated every year and when special holidays are announced.

## Brand Commitments
- Name: Tang Tak (ถังแตก).
- UI copy in short, simple English. One exception: "โบนัสออก รวยไม่ไหวแล้ว" on a bonus payday.
- A bucket whose water follows the time left, and a rubber duck that shows the mood. Pinned state colours: sky blue (over 66%), yellow (34-66%), orange (33% or less), green (payday).
- Tapping the bucket changes the joke.

## Evidence on Hand
- Bank of Thailand Notification 37/2569 (18 bank holidays for 2027). The app list matches the full list supplied by the owner, day by day. The 2026 list was checked through press reports only.
- No users, reviews or usage data exist. Do not invent any.

## Product Principles
1. The number wins. Anything that makes it smaller or slower to find goes.
2. The date must be right before the page is fun.
3. Money stays optional, quiet and on the device.
4. Jokes are about the bucket or the duck, never about the user being poor.
5. The mood never argues with the money. Early in the cycle the app is relaxed; it does not make people long for payday. If money is already low, it stands beside them: no party, no drama, no scolding.
6. Old phones are the baseline, not an exception.

## Accessibility & Inclusion
Touch targets of at least 44px, text contrast of at least 4.5:1, and no meaning carried by colour alone. Respect reduced motion.
