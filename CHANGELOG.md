# fairy-ring

## 0.2.8

### Patch Changes

- 40e59c2: - remove `current-site-url` from `<fairy-ring>` and replace with `from-url` to select starting site
  - falls back to the page's `?from-url=` query parameter
  - with neither, the frame starts on a random site
  - `<fairy-ring>` appends `?from-url=` to home link so that `<fairy-frame>` homepage opens on the referring site

## 0.2.7

### Patch Changes

- 671c6eb: `scope = "path"` now matches sub-paths of the site's URL, as documented. when sites overlap, the most specific one is current.

## 0.2.6

### Patch Changes

- 5cac5e2: - add `<fairy-frame>`
  - add optional `sites[].embed` config
    - add `open` and `openInNewTab` strings
  - widgets now nested in `::part(widgets)`
  - standalone bundle no longer re-exports

## 0.2.5

### Patch Changes

- 9177c00: accept `configUrl` and HTML attributes in the React, Solid, and Vue wrappers

## 0.2.4

### Patch Changes

- 97323df: strip comments from the standalone bundle

## 0.2.3

### Patch Changes

- 3e1bfad: remove the empty root index entrypoint

## 0.2.2

### Patch Changes

- 20b199d: publish a json schema for fairy-ring.toml at dist/config.schema.json

## 0.2.1

### Patch Changes

- dd948fd: auto-release

## 0.2.0

### Minor Changes

- 6dfd250: first beta api
