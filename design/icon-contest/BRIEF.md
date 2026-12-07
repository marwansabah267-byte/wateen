# مسابقة أيقونة التطبيق — الموجز المشترك

You are one of 7 designers competing for the app icon of a home-healthcare app in Iraq
(doctors/nurses visit patients at home). A separate judge will score all entries.

## Brief (from the client)
- Minimalist, modern smartphone app icon.
- Concept: a smart, elegant geometric fusion of a HOUSE (warm, simple roof) and a HEARTBEAT line,
  forming one harmonious symbol of care and safety at home.
- Style: Modern Flat with Subtle Depth. Very clean edges.
- NO text, letters or numbers.
- Colors: "elegant black" (الأسود الأنيق). Mostly black + white/silver; one restrained accent is allowed
  only if it clearly improves the design.
- Must comply with Google Play and App Store: perfectly centered, safe margins, full-bleed square
  1024×1024 with no transparency (stores round the corners themselves), and the symbol must stay inside
  Android's adaptive-icon safe zone (central circle ≈ 61% of the width).
- Must be fully legible at very small sizes (29px, 40px).
- Avoid: anything that looks like a warning sign / exclamation mark, a generic "medical cross", or
  a copy of a well-known brand logo.

## Judging criteria (each 0–10)
1. Concept fusion (house + pulse read as ONE symbol, instantly)
2. Small-size legibility (29/40/58px)
3. Elegance / premium black aesthetic
4. Originality / memorability
5. Store compliance (centering, safe zone, no text, full-bleed)
6. Craft (clean geometry, consistent stroke weights, balance)

## Deliverables (in YOUR folder only: design/icon-contest/agent-N/)
- `icon.svg` — 1024×1024 vector source
- `icon-1024.png` — rendered full-bleed square
- `sizes.png` — a strip showing the icon at 180, 58, 40, 29 px (rounded corners ≈22.5%) on a light
  background, plus a circular-mask version (Android) at 120px
- `RATIONALE.md` — 3–6 lines in Arabic: name of the design, the idea, why it wins
- `generate.cjs` — the script you used

## Tooling
- Chromium + Playwright are pre-installed: `require('playwright')` works; `chromium.launch()` needs no options.
- `design/icon-contest/reference-generate.cjs` is an earlier design you can study for the rendering
  technique (SVG → PNG via page.screenshot). Do NOT just copy its symbol; make your own.
- LOOK at your rendered PNGs with the Read tool and iterate at least twice, especially at 29px.
- Do not touch any file outside your folder. Do not git commit. Do not use the network.
