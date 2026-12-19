---
"fairy-ring": patch
---

- remove `current-site-url` from `<fairy-ring>` and replace with `from-url` to select starting site
  - falls back to the page's `?from-url=` query parameter
  - with neither, the frame starts on a random site
- `<fairy-ring>` appends `?from-url=` to home link so that `<fairy-frame>` homepage opens on the referring site
