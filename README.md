# normalize 🌀

**your mental health toolkit** · est. 2026

A gentle, hand-drawn (OMORI-inspired) website for the **Normalize** organization — a free
mental-health toolkit that runs entirely in the browser. No accounts, no servers, no tracking:
everything a visitor writes (moods, habits) stays on **their own device** via `localStorage`.

## Sections
- **About Us** — who you are & your mission
- **Awareness** — myth-vs-fact flip cards, signs to check on a friend, and crisis hotlines
- **Mood Tracker** — log how you feel with hand-drawn faces + notes, see a 7-day history
- **Habit Tracker** — plant habits, check them off daily, watch streaks grow
- **Sleep Support** — a 4-7-8 breathing exercise, a bedtime calculator, and a wind-down list
- **Donate** — support tiers + copy-to-clipboard giving methods

Plus a **White Space ☀️ / Black Space 🌙** light/dark theme toggle (a nod to OMORI), fully
responsive layout, and a mobile menu.

## Run it locally
It's plain HTML/CSS/JS — no build step. Any static server works:

```bash
# from this folder
python3 -m http.server 4321
# then open http://localhost:4321
```

(Or just open `index.html` in a browser — though a server is recommended so fonts/paths load cleanly.)

## Deploy it (free)
Because it's static, you can host it anywhere:
- **GitHub Pages** — push this folder to a repo, enable Pages on the `main` branch.
- **Netlify / Vercel** — drag-and-drop this folder, or connect the repo. No settings needed.

## Make it yours ✏️
A few spots are placeholders — search the files for these and swap in your real info:

| What | Where |
|------|-------|
| **Your logo** | Drop `logo.png` into `assets/` (see `assets/README.txt`). Falls back to a text wordmark if absent. |
| **Crisis hotlines** | `index.html` → the `#crisis` block. **Please verify & replace with the correct numbers for your region before publishing.** |
| **Donate accounts / links** | `index.html` → `.donate-methods` (GCash number, PayPal, Ko-fi links). |
| **Mission / copy** | `index.html` → the `#about` and other sections. |
| **Colors & fonts** | `css/style.css` → the `:root` (White Space) and `[data-theme="black"]` (Black Space) variables at the top. |

## Files
```
normalize/
├─ index.html        # all page content & structure
├─ css/style.css     # the hand-drawn OMORI aesthetic + both themes
├─ js/app.js         # mood tracker, habits, breathing, bedtime, theme, nav
└─ assets/           # put logo.png here (favicon.svg included)
```

## A note on care 💛
Normalize is a peer-support toolkit made with love — **not** a substitute for professional
diagnosis or treatment. Keep the crisis resources accurate and visible. You're doing something
kind by building this.
