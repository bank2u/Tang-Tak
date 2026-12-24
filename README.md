# Tang Tak (ถังแตก)

How many days until payday? Open it and the answer is the biggest thing on the screen.

Payday is the 25th. If that is a weekend or a Thai bank holiday, the app counts to the working day before. The bucket's water level shows how much of the cycle is left.

## Run it

It is a static site with no build step. Serve this folder with any web server:

```bash
python3 -m http.server 8000
```

- `http://localhost:8000/` is the app.
- `http://localhost:8000/preview.html` shows the app on chosen dates.

To install it or use it offline, host it over HTTPS (`localhost` also works).

An installed app updates itself. It opens from the saved copy and fetches a new one behind it. An app that stays open checks when the user comes back, at most once an hour, and starts the new copy while it is hidden.

## Update the holidays

Edit `holidays.js` once a year, and whenever a special bank holiday is announced. The list for the next year usually comes out in August, on the [Bank of Thailand site](https://www.bot.or.th/en/financial-institutions-holiday.html). Phones pick up the new file by themselves, the next time the app is opened or left after a check.

A year with no list is checked for weekends only, and the app says so. The lists now cover 2026 and 2027.

## Change the themes

Each pay cycle can wear a theme, such as Songkran for the April payday. July, August and September pick one of rain, space and pirates, and the pick is the same on every phone. The calendar is in `themes.js`, and each theme is a file in `themes/`. The app loads only the one it needs. Set `LIVE` to `false` there to switch all of them off. The steps to add, remove or move one are in `.claude/skills/theme/SKILL.md`, which Claude Code also uses as a skill.

## Files

| File | What it does |
|---|---|
| `index.html`, `style.css`, `app.js` | The screen |
| `bucket.js` | Draws the bucket, the number and the duck |
| `jokes.js` | Speech bubble lines, 30 for each phase and 30 for steady mode |
| `themes.js` | The calendar of themes, the bonus ribbon and shapes that themes share |
| `themes/` | One file per theme. Only the one of the running cycle is loaded |
| `letters.js` | Draws headings and button labels in the same letters as the number |
| `payday.js` | Date and money rules |
| `holidays.js` | Bank holidays by year |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install and offline mode |
| `preview.html` | Look at the app on any date (not part of the app) |
| `PRODUCT.md`, `DESIGN.md` | What the product is and how it looks |
| `DUCK.md` | Character sheet for the duck (in Thai) |

## Tests

```bash
node --test tests/payday.test.js tests/themes.test.js
```

```bash
node tests/app.e2e.js
```

The second one needs [Playwright](https://playwright.dev).

## Credits

The big digits and the lettering are outlines from Lilita One by Juan Montoreano, [SIL Open Font License 1.1](https://openfontlicense.org). The Thai phrase on a bonus payday is outlines from Mitr by Cadson Demak, under the same license.
