# Vite CSS Import Issue Reproduction

This is a minimal reproduction repository for demonstrating an issue with Vite when a CSS file contains only `@import` statements.

## Issue Description

This reproduction demonstrates behavior with CSS-only entrypoints where the main CSS file contains only `@import` statements to other CSS files.

Reference: https://github.com/barrel/shopify-vite/issues/237

## Project Structure

```
.
├── index.html          # HTML entry point that links to main.css
├── main.js             # Minimal JS entry point
├── main.css            # CSS file that ONLY contains @import statements
├── styles/
│   ├── base.css        # Actual CSS rules for base styles
│   └── theme.css       # Actual CSS rules for theme styles
├── vite.config.js      # Vite configuration
└── package.json        # Project dependencies
```

## Key Files

### main.css
This file contains **only** `@import` statements:
```css
@import './styles/base.css';
@import './styles/theme.css';
```

### styles/base.css and styles/theme.css
These files contain the actual CSS rules.

## How to Reproduce

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

4. Check the generated build output in `dist/` directory

## Expected Behavior

The CSS should be properly bundled and all styles should be applied regardless of whether the main CSS file contains only imports or actual CSS rules.

## Actual Behavior

(Describe the specific issue you're experiencing with this setup)

## Environment

- Node.js: v20.x
- npm: v10.x
- Vite: ^6.0.3