# Vite CSS Import-Only Entry Missing `isEntry` Reproduction

Minimal reproduction for a Vite regression where CSS entry files containing only `@import` statements are missing `isEntry: true` in the manifest when using array-based input.

## Issue Summary

When a CSS entry file contains only `@import` statements (no actual CSS rules) and entries are specified as an **array** in `rollupOptions.input`, Vite fails to mark the entry with `isEntry: true` in `manifest.json`.

- **Regression introduced:** Vite 7.2.0
- **Works correctly in:** Vite 7.0.0, 7.1.x
- **Root cause:** Array-based input handling differs from object-based input

| Input Format | Import-only CSS `isEntry` |
|--------------|---------------------------|
| `string[]` array | **MISSING** ❌ |
| `Record<string, string>` object | **Present** ✅ |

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
├── vite.config.js             # Uses vite-plugin-shopify (array-based input)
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

## Testing Array vs Object Input

### Array-based input (BUG):
```js
// vite.config.js
export default defineConfig({
  build: {
    manifest: true,
    rollupOptions: {
      input: [
        'frontend/entrypoints/main.css',
        'frontend/entrypoints/main.js'
      ]
    }
  }
})
```

Result: `frontend/entrypoints/main.css` is **missing** `isEntry: true`

### Object-based input (WORKS):
```js
// vite.config.js
export default defineConfig({
  build: {
    manifest: true,
    rollupOptions: {
      input: {
        'main-css': 'frontend/entrypoints/main.css',
        'main-js': 'frontend/entrypoints/main.js'
      }
    }
  }
})
```

Result: All entries have `isEntry: true` ✓

## Why This Matters

Plugins like `vite-plugin-shopify` use glob-based entry discovery which naturally produces array input:

```js
const input = glob.sync(['frontend/entrypoints/**/*'], { onlyFiles: true });
// Returns: ['frontend/entrypoints/main.css', 'frontend/entrypoints/main.js', ...]
```

Array-based input is a valid Rollup format - both formats should produce consistent manifest output.

## Version Testing

```bash
# Works correctly
npm install vite@7.1.0 --save-dev
npm run build

# Bug present
npm install vite@7.2.0 --save-dev
npm run build
```
