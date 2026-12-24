# What is in this folder

- The pages here are **version 10** of nwzlabs.com (20 Dec 2026).
- The live site is **version 11** (22 Dec 2026). Its pages were uploaded straight to Cloudflare and are **not** in this repository.
  Read the live pages before building a new version from this folder.
- Added 24 Dec 2026, and live: `assets/share.jpg` (the picture shown when a link is shared) and `sitemap.xml`
  (all 12 public pages at their main addresses). The worker in `worker/worker.js` copies these two files from this
  repository into Cloudflare the first time they are asked for.
