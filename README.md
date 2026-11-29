# Kiss My Body — website

Premium website for the Kiss My Body body-care and fragrance brand. Currently: the hero section.

## Hero section
- Product slider for the six Bright & Shine perfume body lotions; the background colour follows each tube
- Ingredients orbit each product in depth around a soft glow, with fine orbit lines and drifting glints
- WebGL water-ripple background that reacts to the cursor and touch
- Navbar with hover dropdowns (Body Care, Body Fragrance, Home Fragrance) and a full-screen mobile menu
- Add to cart micro-interaction, autoplay with progress, swipe and keyboard navigation
- Layout and type sizes based on the golden ratio; tuned for laptop, iPad and mobile

## Tech
Next.js 16 (App Router), React 19, TypeScript, CSS Modules, GSAP, WebGL2.

## Run locally
```bash
cd website
npm install
npm run dev        # http://localhost:3000
```

Production build:
```bash
cd website
npm run build
npm start
```

## Repo layout
| Path | What |
|---|---|
| `website/` | The Next.js site |
| `website/public/products/` | Product cut-outs used on the site |
| `website/public/ingredients/` | Ingredient cut-outs used on the site |
| `products/` | Original product photos |
| `additional_image_assets/` | Original generated ingredient and splash images |
| `ASSET_BRIEF.md` | Prompts and specs used to generate the ingredient images |

## Notes
- Display fonts are placeholders (Italiana, Pacifico) until the licensed TAN Mignon Display and Apricots files are added. Swap instructions are in `website/src/app/layout.tsx`.
- Nav and cart links are placeholders (`#`).
