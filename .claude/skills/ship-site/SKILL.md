---
name: ship-site
description: Build, check and ship earcut.com (earcut-fe) — the landing page, /pitch, /links and the legal pages. Use when changing the public site. A push to main deploys to production through Vercel.
---

# Ship earcut.com

**Vercel is connected to GitHub.** Every push to `main` goes live on earcut.com within seconds. A push to any other branch gets a preview URL.

## Before pushing
1. `npm run build` (type-check and Vite build).
2. Check at 320, 375 and 1280 px wide, in dark and light themes, with reduced motion on and off. The hero walkthrough, waveform footer and liquid pointer all animate.
3. Static pages in `public/` (`pitch.html`, `links.html`, `privacy.html`, `terms.html`, `404.html`) each load `/theme.js` and `/theme.css`. Keep those tags in any new page.
4. Copy follows the `earcut-rules` skill: brand-offer-first positioning, fictional brands and artists, AI-generated examples labelled, no event branding.

## Shipping
- Work on a branch, check its Vercel preview, then merge through a pull request into `main`.
- After merging, load https://earcut.com, https://earcut.com/pitch and https://earcut.com/links, and click "Open Studio" to check that the theme carries over.
