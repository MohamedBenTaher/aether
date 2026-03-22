# Aether — marketing site

Vite + React + TypeScript + **Tailwind CSS v4** landing experience (hero, bento features, testimonial, CTA) aligned with the mobile app palette. **About** and **Privacy** use the same chrome (nav + footer).

## Stack

- [Tailwind v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- [React Router](https://reactrouter.com/)
- [Iconify](https://iconify.design/) web component (Solar icons) — script in `index.html`
- [Fontshare](https://www.fontshare.com/): **Zodiak** (serif), **Satoshi** (sans)

## Dark mode

`useDarkClass` toggles the `dark` class on `<html>` from **`prefers-color-scheme`**. All `dark:` utilities follow that.

## Scripts

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
npm run preview
```

## Routes

| Path        | Content                                      |
| ----------- | -------------------------------------------- |
| `/`         | Full marketing page (from your HTML design) |
| `/about`    | About                                        |
| `/privacy`  | Privacy (draft — legal review before launch) |

## Deploy

Static hosting for `dist/` after `npm run build`. Set `base` in `vite.config.ts` if not served from domain root.
