# MASTER BRIEF — TheYarnHook: 4 "WOW" UI concept templates for client showcase

**Model:** Claude Opus 4.6 (Thinking). **Environment:** VS Code + Antigravity.

> How to use: save this file as `docs/MASTER_BRIEF.md` in the project, put your logo photo at `public/brand/logo-source.jpg` (or the matching extension), then tell the agent: **"Read docs/MASTER_BRIEF.md fully and execute it end to end."**

You are the lead of a virtual studio. Each installed skill is a team member with a fixed role. Before acting in a role, open that skill's SKILL.md and follow it. Never claim a skill was used unless you actually loaded it. Work autonomously end to end; make routine decisions yourself. Present results only at the end.

---

## 0. THE BRAND (the logo is the source of truth)

Logo file: `/public/brand/logo-source.*` (a photo of the printed card: it has glare and a shadow). Analyse it and build from it:

- **Mark:** thin circular ring in blush-rose; a watercolour-style pink/coral yarn ball with a dark brown crochet hook on top right; a thread trailing from the ball that curls into small HEARTS (one by the ball, one under the wordmark).
- **Wordmark:** "The" small + "Yarn Hook" large, in a flowing hand-lettered brush script, dark brown/charcoal, with a swash underline.
- **Tagline:** "Premium Crochet Yarn" in a bold humanist sans, raspberry/crimson.
- **Personality:** warm, handmade, loving, premium but friendly. Sweet, not childish. Luxurious, not cold.

Tasks:

1. Sample exact colours from the logo with pixel analysis (ring blush, ball coral, raspberry tagline, ink brown) and make them brand tokens. Do not eyeball.
2. Produce clean logo assets: remove the card background, glare and shadow; give a transparent PNG/SVG-traced full lockup, a ball-and-hook icon only (favicon, loader, cart icon), and a REVERSED version that works on dark backgrounds. Never redraw, stretch or recolour the lettering carelessly; keep clear space around it equal to the ring thickness × 4.
3. Typography: the script wordmark comes only from the logo artwork. For the UI choose fonts that complement a hand-lettered script (an elegant display serif or soft humanist display for headings, a clean humanist sans for body, and a mono for shade codes). Justify the choice per concept. Use a script font only as a rare accent, never for paragraphs.
4. Brand motif for the whole site: the HEART-ENDED THREAD. A thread that unspools and ends in a small heart appears as the signature in loaders, dividers, cursor trails and the add-to-bag animation. Make it subtle, not cutesy.
5. Replace the old curved-line "TheYarnHook" logo in the current build everywhere, including favicon and OG image.

**Business:** small-batch crochet yarn studio in Bengaluru, selling across India (₹).

**ONLY FOUR CATEGORIES exist: DESIRE, MILKA, SOUFFLE, PLUSH LUXE.** No other categories. (Weight, fibre and colour are filters, not categories.)
Primary navigation: Shop · Desire · Milka · Souffle · Plush Luxe · Shade Wall · Our story.

Collection moods (harmonise each with the logo's rose):

- **Desire** = velvet merino & silk, wine/rose
- **Milka** = milk-tea cream & caramel, slow mornings
- **Souffle** = butter/peach, light as a whisk, super chunky
- **Plush Luxe** = midnight plum chenille, soft luxury

---

## 1. AUDIT THE CURRENT BUILD FIRST

Use agent-browser (375 / 768 / 1440 px) and log every defect. These MUST be fixed:

1. Doubled/ghosted overlapping text on collection cards ("Desire" over "Collection", "Desire" over "Yarn", "Plush" over "Luxe Collection").
2. A fully black blank screen appears at some point (stuck loader, route transition or WebGL failure). Find the root cause, fix it, and add a guaranteed fallback so the page can never render black.
3. Padding bugs: breadcrumb and product image touch the left viewport edge; the wishlist button clips on the right at 1440px.
4. Product/image mismatch: e.g. "Velvet Ember" shows an unrelated pink "Starlite" pack. Every image must fit the product it represents.
5. Hero line-height too loose; the whole site feels flat and template-like.

---

## 2. COMPETITOR RESEARCH

With agent-browser study (screenshots + notes, mobile and desktop, including product, cart, checkout):

- https://kaysonindia.in/ (Shopify yarn store: mega-menu, heavy discount badges, colour counts, quick-add)
- https://yarnaddict.in/ (JS-rendered app: study how the shopper must pick a SHADE CODE before adding to cart, how it validates, how the cart shows the chosen shade)
- Official Ganga Acrowools store (search "Official Store of Ganga Acrowools Crochet & Knitting Yarn")

If a site blocks automation or renders empty, say so; never invent observations.

Output a **"Competitor Teardown"** table: strengths / weaknesses / the gap TheYarnHook can own. Likely gap: they are catalogue-and-discount driven and flat; shade picking is a utility. TheYarnHook should feel like a loved craft brand with a tactile, 3D, delightful shade experience.

---

## 3. IMAGE POLICY (temporary placeholders for a PRIVATE showcase)

The owner will upload real product photos later. For now:

- Use images already in the project, and/or capture screenshots / download product images from the three competitor sites with agent-browser, to stand in as placeholder product imagery.
- Put ALL borrowed images in ONE folder: `/public/placeholders/` and reference them ONLY through ONE manifest (`placeholders.json`: id, file, source URL, product it stands in for). Components never import them directly, so replacing everything later is a single manifest edit.
- Prefer tight crops of the yarn itself (texture, colour) and hide labels/brand marks. Never show a competitor's logo, site name, prices, copy, layout or page screenshots as design. Only the yarn imagery is borrowed.
- Match images to products by yarn type/colour logic: Plush Luxe ← chenille/velvet images; Souffle ← chunky/airy images; Milka ← cream/caramel images; Desire ← pink/wine images. Never mismatch.
- **Placeholder Mode guard:** set `NEXT_PUBLIC_PLACEHOLDER_MODE=true`; when on, render a small "Concept preview · placeholder imagery" tag, add noindex/nofollow + robots disallow, and make the production build print a loud warning. State clearly in the final report that these images must be replaced before any public launch.
- The hero and signature visuals must NOT depend on borrowed photos: use the procedural 3D yarn (below), brand illustration and original generated media (ai-video-generation) so the concepts look original even in placeholder mode.

---

## 4. THE TEAM (roles → skills)

| Skill | Role |
|---|---|
| brainstorming | Creative Director (concepts, story, differentiators) |
| brand | Brand Strategist (logo system, voice, collection identities, logo-asset cleanup rules) |
| design-system | Design-System Lead (tokens per concept) |
| ui-ux-pro-max | UX Architect (flows, components, accessibility, conversion) |
| design | Senior Product Designer (layout, composition) |
| design-taste-frontend | Art Director with VETO power (rejects templated/"AI-slop" work) |
| frontend-design | UI Designer (typography, spacing, hover/focus states) |
| ui-styling | Styling Engineer (theming, responsive polish) |
| banner-design | Banner & Promo Designer (hero banners, promo strips) |
| writing-plans | Program Manager |
| executing-plans | Lead Frontend Engineer |
| ai-video-generation | Video/Content Producer (original loops, posters) |
| remotion-best-practices | Motion Director |
| remotion-to-hyperframes | Motion Integration Engineer |
| slides | Presentation Designer (client showcase deck) |
| agent-browser | QA Lead (test, capture, sign-off) |

**Preflight:** confirm every skill exists in the PROJECT skills folder (`.agents/skills` and `.agent/skills`). Install any missing one via the skills.sh CLI after finding the exact source; never guess names. Also search skills.sh (`npx skills find`) and open-source ecosystems for verified skills/libraries on: three.js / react-three-fiber, GSAP/ScrollTrigger, smooth scroll, shaders, motion, e-commerce UX. Install only what you verify and list why. Print a **Skill | Status | Role** table.

---

## 5. SIGNATURE FEATURES (in every concept, each in its own style)

### A. SHADE-CODE-FIRST PURCHASING (inspired by yarnaddict, done far better)

- Product pages show shade codes (e.g. "110-TYH · Wine") as rich chips: swatch + code + name + stock state. Add to bag is blocked until a shade is chosen, with friendly validation (gentle shake + helper text), never silent.
- Choosing a shade instantly recolours a LIVE 3D skein (smooth colour lerp, fibre lighting) and updates price, stock, gallery label and URL (`?shade=110-TYH`).
- Quantity per shade, multi-shade add, low-stock and notify-me, recently viewed shades.
- Cart and checkout show each line with swatch + shade code + collection; codes are never lost on edit.
- **Shade Wall:** all shades of a collection as an interactive 3D/mosaic grid, colour-family filter, compare 2–4 shades under warm/cool/daylight light, save a palette to the wishlist.

### B. 3D & MOTION

- Procedural yarn with react-three-fiber/three.js: a wound skein (tube along a looping curve), fibre-noise shader (fuzzy halo for chenille, sheen for merino-silk), soft shadows. The hero skein echoes the logo: a ball with a crochet hook. A scroll-linked thread unspools through the page and ends in a small heart at the CTA.
- Cursor-reactive thread with believable rope physics, magnetic buttons, scroll reveals, parallax, smooth scroll, route transitions, and an add-to-bag animation where the skein flies into the bag trailing a heart-ended thread.
- **Mandatory safety:** lazy-load WebGL, SSR-safe dynamic imports, a CSS/SVG fallback when WebGL fails or on low-end devices, prefers-reduced-motion support, capped pixel ratio, 60fps target, no black screen ever.

### C. ORIGINAL DIFFERENTIATORS

- Yarn Calculator (project + size → skeins and weights), "Match My Mood" quiz routing to one of the four collections, WhatsApp order/help, COD + UPI messaging, pincode delivery estimate, project gallery listing the exact shade codes used.

---

## 6. THE FOUR CONCEPTS

Four genuinely different directions (layout logic, type, colour, motion), not recolours. Routes `/concepts/a` … `/concepts/d` plus a polished switcher at `/concepts`. They share one data layer (4 collections, products, shades, cart) so the client compares design, not content.

Each concept builds: Home, a Collection page (Desire), Product page with shade selector + 3D skein, Shade Wall, Cart drawer; mobile-first. Each shows the logo at its best (light concepts use the full lockup; dark concepts use the reversed version or a light badge) and has its own tokens, brand-voice lines, promo/hero banners and one short original hero loop or animated title.

- **A — "Soft Atelier":** warm ivory + blush editorial luxury; refined serif; one hero 3D ball-and-hook that unspools through the page; museum-calm whitespace.
- **B — "Colour Lab":** shade-obsessed and immersive; the Shade Wall IS the homepage; huge colour fields flood the screen on hover; interactive 3D mosaic; geometric sans + mono shade codes.
- **C — "Heart & Hook Pop":** joyful collage/sticker UI built around the logo's hearts and thread; chunky type, bouncy physics, a squishy rolling 3D skein; made for amigurumi and Gen-Z makers.
- **D — "Velvet Night":** dark luxury; glass, glow, a chenille/velvet shader reacting to light and cursor; Plush Luxe as the star; cinematic scroll.

---

## 7. QUALITY BAR (taste gate)

- Art Director scores each concept 1–10 on originality, typography, composition, motion, tactility, polish, brand fit (logo harmony). Anything under 9 is reworked. Keep a visible scorecard.
- **Banned:** default Inter/Roboto-only looks, purple-gradient AI slop, generic card grids, hero + three icon features, ghosted/overlapping text, misaligned padding, janky easing, a logo that looks pasted on.
- **Required:** intentional type scale, 8-pt rhythm, consistent radii, AA contrast, visible focus states, micro-interactions on every interactive element, honest empty/loading/error states, original warm copy.

---

## 8. WORKFLOW

1. Preflight skills + clean logo assets and tokens (brand, design-system)
2. Audit current build (agent-browser)
3. Competitor Teardown + capture placeholder imagery into `/public/placeholders` with manifest (agent-browser)
4. Concept strategy and voice (brainstorming, brand)
5. Flows and component specs (ui-ux-pro-max)
6. Milestone plan with acceptance criteria (writing-plans). Post it, then continue immediately
7. Fix all Section 1 defects in the shared foundation (executing-plans)
8. Build the four concepts. If Antigravity's Agent Manager supports parallel agents, run one agent per concept on the shared data layer (executing-plans, design, frontend-design, ui-styling, design-taste-frontend)
9. Banners, hero loops, animated titles (banner-design, ai-video-generation, remotion-best-practices, remotion-to-hyperframes)
10. QA every concept at 375/768/1440: shade selection and validation, add to bag, cart, shade wall, console errors, broken assets, layout shift, focus order, Lighthouse (mobile Performance ≥ 85 with 3D, Accessibility ≥ 95, SEO ≥ 95). Fix and re-test (agent-browser)
11. Client showcase deck: screenshots/GIFs of each concept, its story, strengths/trade-offs, a recommendation, and the competitor gap it exploits (slides)
12. Final report

---

## 9. DEFINITION OF DONE

- Zero build errors, zero console errors, no black screen, only the four categories (Desire, Milka, Souffle, Plush Luxe)
- Real logo used correctly everywhere (clean lockup, icon, reversed), colours sampled from it
- Four distinct scored concepts at `/concepts`, each with the full shade-code purchase flow
- Placeholder imagery isolated behind `placeholders.json` with the Placeholder Mode guard working
- Competitor Teardown, scorecards, QA report and client deck delivered
- Final report: run instructions, folder map, Skill Log (skill → role → phase → output), extra skills/libraries installed and why, and a checklist of what the owner must supply (clean logo file, real product photos, real shade list and prices)
- If anything could not be completed, say exactly what and why. Never present unverified claims as done.
