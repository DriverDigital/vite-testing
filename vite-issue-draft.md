# CSS-only-import entries missing `isEntry: true` when using array-based input

## Description

When a CSS entry file contains only `@import` statements (no actual CSS rules) and entries are specified as an **array** in `rollupOptions.input`, Vite fails to mark the entry with `isEntry: true` in the manifest.

This is a **regression introduced in Vite 7.2.0** - it works correctly in 7.0.0 and 7.1.x.

**Key finding:** The bug only occurs with array-based input. Object-based input works correctly.

| Input Format | Import-only CSS `isEntry` |
|--------------|---------------------------|
| `string[]` array | **MISSING** ❌ |
| `Record<string, string>` object | **Present** ✅ |

## Reproduction

https://github.com/DriverDigital/vite-testing

### Minimal config to reproduce (no plugins needed):

**vite.config.js:**
```js
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    manifest: true,
    rollupOptions: {
      // Array-based input triggers the bug
      input: [
        'frontend/entrypoints/main.css',
        'frontend/entrypoints/main.js',
        'frontend/entrypoints/styles/main.css',
        'frontend/entrypoints/styles/theme.css'
      ]
    }
  }
})
```

**frontend/entrypoints/main.css:** (contains ONLY imports)
```css
@import "./styles/theme.css";
@import "./styles/main.css";
```

**frontend/entrypoints/styles/theme.css:** (contains actual CSS rules)
```css
:root {
  --primary-color: #646cff;
}
```

### Steps to reproduce

```bash
npm install
npm run build
cat dist/.vite/manifest.json
```

## Expected manifest output

```json
{
  "frontend/entrypoints/main.css": {
    "file": "main-[hash].css",
    "src": "frontend/entrypoints/main.css",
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
  }
}
```

Note: `isEntry: true` is missing for the import-only CSS file, while all other entries have it.

## Object-based input works correctly

The same CSS file gets `isEntry: true` when using object format:

```js
rollupOptions: {
  input: {
    'main-css': 'frontend/entrypoints/main.css',
    'main-js': 'frontend/entrypoints/main.js',
    'styles-main': 'frontend/entrypoints/styles/main.css',
    'styles-theme': 'frontend/entrypoints/styles/theme.css'
  }
}
```

This produces the expected manifest with `isEntry: true` for all entries.

## Version Comparison

| Vite Version | Array input `isEntry` | Object input `isEntry` |
|--------------|-----------------------|------------------------|
| 7.0.0 | ✅ Present | ✅ Present |
| 7.1.0 | ✅ Present | ✅ Present |
| 7.2.0 | ❌ Missing | ✅ Present |
| 7.3.1 | ❌ Missing | ✅ Present |

## Impact

Build tools and plugins that use array-based input (common for glob-based entry discovery) cannot rely on `isEntry` for CSS files that only contain imports.

Affected plugins include:
- `vite-plugin-shopify` - uses glob discovery which produces array input ([issue #237](https://github.com/barrel/shopify-vite/issues/237))
- Any plugin using `fast-glob` or similar to discover entry points

## Why this matters

Array-based input is a valid Rollup input format documented in the Rollup docs. Both formats should produce consistent manifest output.

CSS files containing only `@import` statements are a common pattern for:
- Aggregating styles from multiple files
- Creating theme entry points
- Organizing CSS in larger projects

## Related Issues

- #14271 (CSS entry point manifest issues)
- #19960 (Empty CSS generating JS files - fixed in v7.1.0)

Note: This differs from #19960 which addressed **empty** CSS files. These files are not empty - they contain valid `@import` statements that Vite processes and bundles correctly.

## System Info

```
System:
    OS: macOS 14.x
    CPU: Apple M-series
  Binaries:
    Node: 20.x
    npm: 10.x
  npmPackages:
    vite: 7.3.1
```
