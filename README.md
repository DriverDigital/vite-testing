# Vite CSS Import-Only Entry Missing `isEntry` Reproduction

Minimal reproduction for a Vite regression where CSS entry files containing only `@import` statements are missing `isEntry: true` in the manifest.

## Issue Summary

When a CSS entry file contains only `@import` statements (no actual CSS rules), Vite correctly bundles the imported content but fails to mark the entry with `isEntry: true` in `manifest.json`.

- **Regression introduced:** Vite 7.2.0
- **Works correctly in:** Vite 7.0.0, 7.1.x
- **Broken in:** Vite 7.2.0+

Reference: https://github.com/barrel/shopify-vite/issues/237

## Project Structure

```
.
├── frontend/
│   └── entrypoints/
│       ├── main.css           # CSS with ONLY @import statements (BUG)
│       ├── main.js            # JS entry (works correctly)
│       └── styles/
│           ├── main.css       # CSS with actual rules (works correctly)
│           └── theme.css      # CSS with actual rules (works correctly)
├── vite.config.js             # Uses vite-plugin-shopify
└── package.json
```

## Reproduction Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build:
   ```bash
   npm run build
   ```

3. Check manifest:
   ```bash
   cat assets/.vite/manifest.json
   ```

## Expected Manifest

```json
{
  "frontend/entrypoints/main.css": {
    "file": "main-[hash].css",
    "src": "frontend/entrypoints/main.css",
    "isEntry": true
  }
}
```

## Actual Manifest (Vite 7.2.0+)

```json
{
  "frontend/entrypoints/main.css": {
    "file": "main-[hash].css",
    "src": "frontend/entrypoints/main.css"
  }
}
```

Note: `isEntry: true` is **missing** for the import-only CSS file, while other entries have it.

## Impact

Build tools and plugins that rely on the manifest to identify entry points cannot distinguish these CSS files from non-entry chunks. This breaks integrations like `vite-plugin-shopify` that generate template snippets based on manifest entries.

## Verification

Test with different Vite versions:

```bash
# Works correctly
npm install vite@7.1.0 --save-dev
npm run build
cat assets/.vite/manifest.json | grep -A4 'main.css"'

# Bug present
npm install vite@7.2.0 --save-dev
npm run build
cat assets/.vite/manifest.json | grep -A4 'main.css"'
```
