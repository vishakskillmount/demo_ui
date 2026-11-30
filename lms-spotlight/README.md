# LMS Spotlight

A charcoal, editorial-style design variant of the Skillmount student dashboard. Static UI only: mock data, no API calls, no auth.

## Run

```
npm install
npm run dev
```

Open http://localhost:5220/. `npm run build` writes a static copy to `dist/`.

## Deploy to Netlify

Deploy from the `spotlight` branch. The `netlify.toml` at the repo root on that branch holds these settings:

| Setting | Value |
|---|---|
| Base directory | `lms-spotlight` |
| Build command | `npm run build` |
| Publish directory | `lms-spotlight/dist` |
| Node version | 22 (from `.nvmrc`) |

No environment variables are needed.

## Stack

React, Vite, Tailwind CSS v4, shadcn-style components on Radix UI, Lucide icons, Figtree.

## Colour

Charcoal surfaces with the logo's blue-to-sky gradient. Dark by default, with a light theme.

## Stress testing

In development, a switch at the bottom of the screen swaps the data (demo, worst case, empty, one, 1,000+ rows), or add `?data=worst`. Production builds do not include it.

Photos come from Unsplash, avatars from pravatar.cc and videos are YouTube placeholders, so they need a network connection.
