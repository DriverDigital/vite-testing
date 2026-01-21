# CSS-only-import entrypoints missing `isEntry: true` in manifest

## Description

When a CSS entry file contains only `@import` statements (no actual CSS rules), Vite correctly bundles the imported content but fails to mark the entry with `isEntry: true` in the manifest.json output.

This is a **regression introduced in Vite 7.2.0** - it works correctly in 7.0.0 and 7.1.x.

This differs from the empty CSS file issue addressed in v7.1.0 (#19960) - these files are not empty; they contain valid `@import` statements that Vite processes and bundles correctly.

## Reproduction

https://github.com/user/vite-css-import-reproduction

**frontend/entrypoints/main.css:** (CSS file with ONLY imports)
```css
@import "./styles/theme.css";
@import "./styles/main.css";
```

**frontend/entrypoints/styles/theme.css:** (CSS file with actual rules)
```css
:root {
  --primary-color: #646cff;
}
```

**vite.config.js:**
```js
import { defineConfig } from 'vite'
import shopify from 'vite-plugin-shopify'

export default defineConfig({
  plugins: [
    shopify({
      themeRoot: '.',
      sourceCodeDir: 'frontend'
    })
  ]
})
```

## Expected manifest output

```json
{
  "frontend/entrypoints/main.css": {
    "file": "main-[hash].css",
    "src": "frontend/entrypoints/main.css",
    "isEntry": true
  },
  "frontend/entrypoints/styles/theme.css": {
    "file": "theme-[hash].css",
    "src": "frontend/entrypoints/styles/theme.css",
    "isEntry": true
  }
}
```

## Actual manifest output (Vite 7.2.0+)

```json
{
  "frontend/entrypoints/main.css": {
    "file": "main-[hash].css",
    "src": "frontend/entrypoints/main.css"
  },
  "frontend/entrypoints/styles/theme.css": {
    "file": "theme-[hash].css",
    "src": "frontend/entrypoints/styles/theme.css",
    "isEntry": true
  }
}
```

Note: `isEntry: true` is missing for the import-only CSS file, while CSS files with actual rules have it.

## Version Comparison

| Vite Version | `isEntry: true` present |
|--------------|------------------------|
| 7.0.0 | ✅ Yes |
| 7.1.0 | ✅ Yes |
| 7.2.0 | ❌ No |
| 7.3.1 | ❌ No |

## Impact

Build tools and plugins that rely on the manifest to identify entry points cannot distinguish these CSS files from non-entry chunks. This breaks integrations like `vite-plugin-shopify` that generate template snippets based on manifest entries.

## Related Issues

- #14271 (CSS entry point manifest issues)
- #19960 (Empty CSS generating JS files - fixed in v7.1.0)

## System Info

```
System:
    OS: macOS
    CPU: Apple M-series
    Memory: 16 GB
  Binaries:
    Node: 20.x
    npm: 10.x
  npmPackages:
    vite: 7.3.1
    vite-plugin-shopify: 4.1.1
```
