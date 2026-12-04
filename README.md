# Tomoni Lab website

共に (tomoni): together. A four-page static site for Tomoni Lab, a maker lab for kids, teens and grown-ups. It follows the Tomoni Lab mood board (v3).

There's no build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Pages

| Page | What's on it |
| --- | --- |
| `index.html` | Hero with a live 3D ESP32 that comes apart and goes back together, the circuit seigaiha band, why people come, how it usually goes, the three boards (hover one to explode it), next build night and the house rules |
| `boards.html` | Scroll-driven exploded views of the ESP32-S3, Arduino Uno and Raspberry Pi 5. Each layer is numbered and listed. Drag a board sideways to turn it. Also has a comparison table and a "which board?" helper |
| `builds.html` | 8 example builds you can filter by board or kind, the Blink sketch running line by line next to a breadboard LED, and how it usually goes |
| `visit.html` | Who's here, why we mix ages, the room, the colour sets (tap one and the whole site changes), the save-a-bench form and FAQ |

## How it's built

- `assets/site.css` holds the design tokens from the mood board: Shironeri, Kinari, Sumi, Kon, Ai, Asagi, Wakatake, Yamabuki, Shu and Toki, plus the five colour sets (Everyday, Haru, Natsu, Aki, Fuyu). Fuyu doubles as dark mode.
- Type: Zen Maru Gothic 900 for display, Zen Kaku Gothic New for text and IBM Plex Mono for technical labels, all from Google Fonts.
- `assets/boards.js` draws the boards in CSS 3D. Each board is a stack of layers made of boxes, so it needs no images or WebGL. To add a board or a part, edit `BOARDS` there.
- `assets/site.js` handles the colour sets (saved in `localStorage`), the scroll and hover animations, the filters, the Blink demo and the form.
- Motion is turned off for people who ask for reduced motion.

## Still to fill in

- `[ADDRESS]` and `[PRICE]` appear in the footer, on the home page and on the visit page.
- The save-a-bench form only confirms on the page. Connect it to a form service (Formspree, Netlify Forms, or your own endpoint) in `assets/site.js` to receive requests.
- Board prices are approximate, from late 2026.

## Hosting

The site is plain static files, so it works on GitHub Pages (Settings → Pages → deploy from `main`, root), Netlify, or any static host. GitHub Pages for a private repository needs a paid GitHub plan.
