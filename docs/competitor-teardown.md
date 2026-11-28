# Competitor Research & Teardown — TheYarnHook

Conducted via `agent-browser` across desktop (`1440×900`) and mobile (`375×812`) viewports.

---

## Live Observations

| Store | Platform | Observed UX & Navigation | Captured Evidence |
|---|---|---|---|
| **KaysonIndia** (`kaysonindia.in`) | Shopify | Strong utility filtering (In stock / Out of stock, Price From–To, Yarn Weight counts), discount badges (`-52%`), colour-count metadata (`23 colours`), 3–5 column grid toggle. Visual feel is bright, catalogue-heavy, and purely utilitarian with visible competitor paper labels on white backgrounds. | `docs/competitors/kayson-desktop.png`, `docs/competitors/kayson-mobile.png` |
| **Ganga Acrowools** (`knittinghappiness.com`) | Shopify | Top marquee promos (`Free shipping over ₹499`, `5% off orders ₹749+`), clear fibre percentage composition on product cards (`70% Alpaca 30% Nylon`), gauge weight tag (`3 LIGHT`), and direct `CHOOSE SHADE` CTA button per card. Clean white mill look but lacks brand warmth or shade preview on grid cards. *(Note: direct URL `/products/alisha-knitting-yarn` returned 404; product slugs differ from title.)* | `docs/competitors/ganga-desktop.png`, `docs/competitors/ganga-mobile.png` |
| **YarnAddict** (`yarnaddict.in`) | Client-rendered SPA / WooCommerce | Top utility bar + WhatsApp widget + bulk-order banner. **Initial render returned empty white screen** during SPA hydration before rendering content after ~3–4s. Famous among makers for forcing **Shade Code selection** (`1000 - CW`, `1200 - CW`, etc.) with circular yarn-ball thumbnails right on product pages before Add to Cart. UI chrome feels crowded (overlapping hero controls & floating cart pill). | `docs/competitors/yarnaddict-desktop.png`, `docs/competitors/yarnaddict-loaded.png` |

---

## Competitor Teardown Matrix

| Dimension | Competitors (KaysonIndia / Ganga / YarnAddict) | Weakness | The Gap TheYarnHook Owns |
|---|---|---|---|
| **Aesthetic & Brand Emotion** | Flat utilitarian Shopify/SPA layouts focused on discounts (`-52%`) and bulk tables. | Zero tactile emotion; feels transactional and generic. | Warm soft-luxury craft brand anchored in the **hand-lettered logo & heart-ended thread motif**, split across 4 distinct collection moods (*Desire, Milka, Souffle, Plush Luxe*). |
| **Shade Selection Flow** | YarnAddict nails shade-code precision (`1000 - CW`) as a plain radio list; Kayson & Ganga use generic dropdowns or sub-pages. | Shade picking feels like a spreadsheet utility rather than choosing colour for art. | **Tactile Shade-Code-First Purchasing**: mini wound yarn-orbs + `110-TYH` chips + friendly shake validation + **live procedural 3D skein colour lerp** + multi-shade bag support & **Shade Wall** daylight/warm light comparison. |
| **Initial Load & Stability** | YarnAddict shows a blank white screen before JS hydrates. | Slow perceived performance and jarring layout shifts. | SSR Next.js 15 App Router with guaranteed CSS/SVG fallbacks for every WebGL scene (**zero blank screens**). |
| **Maker Guidance** | Limited to static descriptions or basic weight labels. | Makers still guess how many skeins a blanket or cardigan needs. | Interactive **Yarn Calculator**, **Match My Mood** quiz, pincode ETA, and project gallery tagged with exact shade codes. |
