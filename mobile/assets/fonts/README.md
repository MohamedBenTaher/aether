# Aether fonts (Zodiak & Satoshi)

The app uses **Zodiak** (display/serif) and **Satoshi** (body/sans) from [Fontshare](https://www.fontshare.com/).

## Setup

1. Download the font families from Fontshare:
   - [Zodiak](https://www.fontshare.com/fonts/zodiak) — get at least Regular (400) and Bold (700).
   - [Satoshi](https://www.fontshare.com/fonts/satoshi) — get at least Regular (400), Medium (500), Bold (700).

2. Place the `.ttf` or `.otf` files in this folder and name them exactly:
   - `Zodiak-Regular.ttf` (or `.otf`)
   - `Zodiak-Bold.ttf` (or `.otf`)
   - `Satoshi-Regular.ttf` (or `.otf`)
   - `Satoshi-Medium.ttf` (or `.otf`)
   - `Satoshi-Bold.ttf` (or `.otf`)

3. If your export uses different names, either rename the files or update the `require()` paths in `app/_layout.tsx` to match.

Then in `app/_layout.tsx`, uncomment the `require()` lines inside `aetherFonts` so the fonts are loaded. Until then, the app runs using system font fallbacks (serif/sans) from the theme.
