# Joel Garvaziz — Portfolio 2026

A GTA VI / Vice City-inspired personal portfolio, hand-built with plain **HTML, CSS and JavaScript**. No frameworks, no build step, no dependencies — open `index.html` and it runs.

---

## Run it

**Option 1 — just open it**

Double-click `index.html`. Everything works from the local file system.

**Option 2 — local server** (recommended if you want clean URLs / testing on your phone)

```bash
npx serve .
```

Then visit the URL it prints (usually `http://localhost:3000`).

---

## What's in the box

```
portfolio/
├── .gitignore              ← keeps private files off GitHub
├── index.html              ← all the content
├── myphoto.png             ← your original photo (local only, ignored by Git)
├── photocard.png           ← your alternate photo card (local only, ignored by Git)
├── css/
│   └── style.css           ← design system + layout + animations
├── js/
│   └── main.js             ← intro, scroll effects, menu, audio, easter egg
├── assets/
│   └── img/
│       ├── hero.svg        ← synthwave sunset artwork
│       ├── myphoto.webp    ← dossier front (from myphoto.png)
│       ├── photocard.webp  ← dossier back (from photocard.png)
│       ├── portrait.svg    ← unused placeholder art
│       ├── mission-01.svg  ← project cover art
│       ├── mission-02.svg
│       ├── mission-03.svg
│       └── mission-04.svg
└── README.md
```

---

## Features

- **Boot sequence** — short "loading" intro, skippable, plays once per browser session.
- **Cinematic hero** — layered SVG artwork, parallax, animated headline.
- **Character dossier** — photo card synced to the theme, click to flip, with a movie quote, 3D tilt on desktop, ID details and profile facts.
- **Loadout grid** — skill categories and tools.
- **Mission log** — four project cards with dates, stacks and expandable details.
- **Journey** — three cards: education, internship and current roles.
- **Credentials** — awards and certifications section.
- **Contact panel** — email, GitHub/LinkedIn links and rotating "B.Tech CSE 2027" seal.
- **Ambient audio** — a soft WebAudio synth pad behind the *Sound* toggle (off by default).
- **Light / dark switch** — sun/moon button in the nav flips between the neon night palette and a daytime Vice City palette. Dark shows the photo card; light shows your original photo. The card and theme always change together, from either control. Your choice is saved and applied before the page paints.
- **Easter egg** — type `VICE` anywhere to swap the palette.
- **Accessible** — skip link, focus states, keyboard-trapped mobile menu, `prefers-reduced-motion` support.
- **Responsive** — tested from 360 px phones up to 1920 px desktops.

---

## Personalise it

Update the matching block in `index.html`:

| What | Where in `index.html` |
| --- | --- |
| Name, location, summary | `<title>`, nav/footer branding, hero `.hero__sub` |
| Email, social links | contact section (`mailto:`, `data-mail`, `.socials`) |
| Photo & photo card | `assets/img/myphoto.webp` and `assets/img/photocard.webp` — see below |
| Skills | tags inside the five `.loadout__card` articles |
| Projects | the four `<article class="mission">` blocks |
| Education, internship, roles | the three `.journey-card` articles in `#journey` |
| Achievements & certifications | the two `.cred` blocks in `#credentials` |

### Your photos

`myphoto.png` (1086 × 1448) is the front of the dossier card; `photocard.png` (896 × 1200) is the back. WebP copies at `assets/img/myphoto.webp` (142 KB) and `assets/img/photocard.webp` (61 KB) keep the page light. Both are cropped to 4:5 with `object-fit: cover`, with no scanlines, gloss or blur over them.

The card and theme are linked: dark shows the photo card (with the quote) and light shows your original photo. Use either the nav switch or the photo — they always change together and the choice is saved. The back face carries a movie quote — “Why so serious?” — The Dark Knight.

If you replace either photo, point the matching `<img>` in `index.html` at your new file, or regenerate the WebP:

```bash
python -c "from PIL import Image; Image.open('myphoto.png').convert('RGB').save('assets/img/myphoto.webp','WEBP',quality=85,method=6)"
python -c "from PIL import Image; Image.open('photocard.png').convert('RGB').save('assets/img/photocard.webp','WEBP',quality=85,method=6)"
```

### Colours and type

Everything is driven by CSS custom properties at the top of `css/style.css`:

```css
:root {
  --pink: #ff2e88;
  --magenta: #d63bff;
  --orange: #ff8a3d;
  --gold: #ffd24a;
  --teal: #26e6c8;
  --bg: #0b0614;
  --ink: #fff3e6;
  --font-display: "Anton", ...;
  --font-ui: "Chakra Petch", ...;
  --font-body: "Inter", ...;
}

/* Daytime palette — used when data-theme="light" */
html[data-theme="light"] { ... }
```

Change those and the whole site re-skins. Fonts load from Google Fonts; if you want a fully offline build, download them and replace the `<link>` in `index.html` with local `@font-face` rules.

### Light / dark theme

The site opens in **dark** mode. The sun/moon button in the nav switches to the light palette and stores the choice in `localStorage` under `jg-theme`; a small inline script in `<head>` applies it before first paint so there's no flash. The dossier card follows the same setting — dark shows the photo card, light shows the original photo — and clicking the card switches both together. Both palettes are defined at the top of `css/style.css` (`:root` and `html[data-theme="light"]`), so you can tune either one without touching the layout.

### Artwork

All the artwork is **original hand-written SVG** (no stock photos, no AI images), so it scales infinitely and weighs a few KB each. The one exception is your dossier photo. You can replace any of them:

- hero — 16:10 (or wider), dark on the left/bottom helps text legibility
- dossier photo — cropped to 4:5
- mission covers — 16:10

---

## Deploy

**GitHub Pages**

This folder is linked to `https://github.com/joel-garvaziz/portfolio.git`. After making changes, push them with:

```bash
git add .
git commit -m "Describe your change"
git push
```

Then enable hosting at: repo → **Settings → Pages → Source: Deploy from a branch → main / (root)**.

**Netlify** — drag the whole folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

**Vercel** — `npx vercel` in the project folder, accept the defaults (it's a static site).

---

## Notes

- No analytics, no cookies, no external requests except Google Fonts.
- `sessionStorage` is used for one thing: remembering that you've already seen the intro this session.
- Original photos and private PDFs stay local and are excluded by `.gitignore`; only the optimized WebP copies are published.

---

Built for Joel Garvaziz — B.Tech Computer Science & Engineering, Saintgits College of Engineering (Autonomous), Kottayam.
