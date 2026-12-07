# GitHub Pages redirect

The showcase used to be published at https://doneelm.github.io/LakeDash_website/.
It now lives at https://lakedash.dev (see the main README). These files replace the
old GitHub Pages site so that existing links still arrive somewhere current:

- `index.html` and `404.html` load `redirect.js`, which sends every path, query and
  anchor to the same place on lakedash.dev (`/LakeDash_website/features/#x` becomes
  `https://lakedash.dev/features/#x`). Without JavaScript, a meta refresh goes to the
  home page.
- `index.html` names `https://lakedash.dev/` as canonical.

GitHub Pages cannot send a real 301, so this is a client-side redirect.
`.github/workflows/pages-redirect.yml` publishes this folder when it changes. Once
traffic to the old address has died off, turn GitHub Pages off in the repository
settings and delete this folder and that workflow.
