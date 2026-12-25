# Price cards (25 Dec 2026)

Live change to nwzlabs.com (version 11 pages, which live in Cloudflare, not in `www/`).

- `before/` is the exact live copy of the three files before the change.
- `after/` is what is live now.
- What changed: one block added at the end of `nwz.css` (nothing above it touched), so the price columns on the
  Fireroom, Brain and Ultimate Brain pricing sections are white cards with a soft shadow
  (`2px 4px 12px` at 8% black; on hover with a mouse `2px 4px 16px` at 16% and a 1% grow, over 0.3s).
  The Fireroom and Brain pricing sections sit on a light band (`#f5f7f9`) so the white cards show.
  `index.html` and `brain.html`: only the stylesheet link changed, `?v=1222a` to `?v=1225a`, so visitors get the new file.
- No wording, price or name changed.
- Backup in Cloudflare storage (same store as the site, not publicly served): keys under
  `backup/2026-12-25-before-price-cards/`.
- To undo: copy the three `before/` files back over `v11/nwz.css`, `v11/index.html` and `v11/brain.html`.
- Shadow values checked against Apple's store stylesheet on 24 Dec 2026.
