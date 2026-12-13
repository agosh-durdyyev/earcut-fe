---
name: pitch-deck
description: Edit the Earcut pitch deck at earcut.com/pitch (public/pitch.html). Use when changing slides, numbers, examples or credits in the pitch.
---

# Edit the pitch deck

The pitch is one static file: `public/pitch.html`. Each slide is a `<section class="slide">` with an `aria-label`.

## Rules
- **Numbers must be real or clearly illustrative.** Deal splits in the demo (for example €2,000 → €1,300 artist, €400 label, €300 Earcut) are illustrative terms, so say so on the slide.
- **Only fictional brands and artists** (Velour, Fizz & Co, Nordwind, Mira…). Label AI-generated images and videos.
- **Credits slide:** every tool used must be listed. Check against `earcut-be/CREDITS.md`: Claude and Anthropic, Remotion, Higgsfield, Veo via fal, ElevenLabs, LRCLIB, Wikimedia Commons, Pixabay, Pexels, yt-dlp, Google Fonts, Noto emoji, lucide.
- No event branding.
- Keep `<script src="/theme.js">` and the theme stylesheet in the `<head>`.

## Check
Open the page at 375 px and 1280 px wide, step through every slide, and confirm that videos have `muted playsinline` so they autoplay on phones. Then ship with the `ship-site` skill.
