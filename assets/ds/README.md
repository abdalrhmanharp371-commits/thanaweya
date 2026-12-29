# نظام التصميم (design system)

`assets/style.css` is a **built** file. Do not edit it by hand.

| File | Role |
|---|---|
| `tokens.css` | Single source of truth: colour, type scale, spacing, radius, elevation, motion. Dark premium is the default theme, `[data-theme="light"]` is the alternative. |
| `src.css` | Components + layout. Uses Tailwind CSS v4, daisyUI 5 (themes `dark` / `light`, mapped to the tokens) and keeps every legacy class name so old markup keeps working. |
| `ds.js` | Built from Motion (`motion` npm package): restrained scroll reveals for `[data-reveal]` elements, header elevation on scroll. Respects `prefers-reduced-motion` and never hides content that is already on screen. |

## Rebuild

```bash
npm i tailwindcss @tailwindcss/cli daisyui motion esbuild
npx @tailwindcss/cli -i assets/ds/src.css -o assets/style.css --minify
npx esbuild ds.src.js --bundle --format=iife --minify --target=es2018 --outfile=assets/ds/ds.js
```

The page never needs a build step: GitHub Pages serves the built `assets/style.css` and `assets/ds/ds.js` as they are.

## Conventions

- Arabic stays `dir="rtl"`, fonts stay the self-hosted `NSans` (body) and `NKufi` (headings).
- Mobile first: 390px is the reference width; desktop rules sit behind `min-width` queries.
- Reveal animations are opt-in per element with `data-reveal`; nothing above the fold is animated.
