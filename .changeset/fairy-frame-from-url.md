---
"fairy-ring": patch
---

- `<fairy-frame>` replaces `current-site-url` with `from-url`, which only picks the starting site
  - falls back to the page's `?from-url=` query parameter
  - with neither, the frame starts on a random site
- `<fairy-ring>`'s home link adds `?from-url=` with the current page, so a `<fairy-frame>` homepage opens on the referring site
