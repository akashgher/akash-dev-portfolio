# SKY Interactive - File-Based Portfolio + Store

A professional creative developer portfolio built with Next.js App Router, Tailwind CSS v4, Framer Motion, MDX, and JSON content files. This version intentionally removes Prisma, PostgreSQL, Docker, and database setup.

## What is included

- Main portfolio homepage
- Projects index and dynamic project case studies from `content/projects/*.mdx`
- Blog index and dynamic blog posts from `content/blogs/*.mdx`
- Writing index and dynamic design notes from `content/writings/*.mdx`
- Studio landing page from `content/services.json` and `content/testimonials.json`
- Storefront and dynamic product pages from `content/products/*.json`
- Admin dashboard protected by Auth.js credentials
- Local file-writing admin create forms
- Stripe checkout route with demo fallback
- S3 signed download route stub
- Subdomain middleware for `studio.*`, `store.*`, and `admin.*`

## Run locally

```bash
npm install
npm run dev
```

Open:

```txt
http://localhost:3000
http://localhost:3000/projects
http://localhost:3000/store
http://localhost:3000/studio
http://localhost:3000/admin
```

## Admin login

The demo credentials are defined in `.env`.

```txt
Email: admin@sky.in
Password: admin123
```

## Content structure

```txt
content/
├── projects/              # MDX case studies
├── blogs/                 # MDX blog posts
├── writings/              # MDX design notes
├── products/              # JSON store products
├── services.json          # Studio services
├── testimonials.json      # Studio testimonials
└── data/
    ├── leads.json         # Local lead submissions
    └── orders.json        # Demo checkout records
```

## Add a new project

Create a file like:

```txt
content/projects/my-project.mdx
```

Use frontmatter:

```mdx
---
title: "My Project"
slug: "my-project"
summary: "Short project summary."
client: "Internal"
role: "Creative Developer"
year: "2026"
discipline: "WebGL prototype"
impact: "What changed because of the work."
techStack:
  - Next.js
  - React Three Fiber
  - Tailwind CSS
tags:
  - WebGL
  - UI
metrics:
  - label: Components
    value: "24"
status: "published"
publishedAt: "2026-04-28"
featured: true
---

## Brief

Write the case study here.
```

## Add a new product

Create a file like:

```txt
content/products/my-asset.json
```

The store pages read fields such as:

```json
{
  "id": "my-asset",
  "title": "My Asset",
  "slug": "my-asset",
  "shortDesc": "Short product summary.",
  "description": "Long product description.",
  "category": ["3D Assets", "Sci-Fi"],
  "priceCents": 1900,
  "currency": "usd",
  "previewImages": [],
  "modelPreviewUrl": "/models/my-asset.glb",
  "licenseTiers": [
    { "name": "Personal", "priceCents": 1900, "terms": "Personal use." }
  ],
  "assetFileKey": "store-assets/my-asset.zip",
  "assetFileName": "my-asset.zip",
  "status": "active"
}
```

## Important production note

The admin dashboard writes directly to local files. That is useful for local development and Git-based publishing. On serverless platforms, runtime disk writes usually do not persist. For production editing, use one of these approaches:

- commit content changes to Git
- add Keystatic or TinaCMS
- send leads to email/Formspree/Resend
- store paid files in S3 or Supabase Storage
- use Stripe records for real payment history

## Environment variables

```txt
AUTH_SECRET="change-me-in-production"
ADMIN_EMAIL="admin@sky.in"
ADMIN_PASSWORD="admin123"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
STRIPE_SECRET_KEY=""
AWS_REGION=""
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
S3_BUCKET=""
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run typecheck
```


## Demo imagery

This version uses external Unsplash CDN URLs in `coverImage` and `previewImages` fields to make the demo feel richer without bundling large files into the ZIP.

- Project/blog/writing images live in MDX frontmatter as `coverImage`.
- Store images live in product JSON as `previewImages`.
- Image metadata is summarized in `content/image-credits.json`.

Unsplash images are free for commercial and non-commercial use under the Unsplash License, and attribution is appreciated but not required. Replace these demo URLs with your own gameplay screenshots, PixiJS captures, rendered asset previews, or branded artwork before production.

## Route themes

This build now supports configurable section themes via the `theme` prop on `SiteShell`.
Examples used in the project:
- Home: fiesta
- Labs: cosmos
- Blogs: earth
- Writings: paper
- Projects: aurora
- Studio: studio
- Store: market

Labs dummy data is stored in `content/labs.json`.

## Latest UI refinement

- Labs cards now use responsive metric grids with smaller, wrapping labels to avoid overflow on narrow screens.
- Global cards have a cleaner glassmorphism panel style.
- Projects now use the new `doodle` route theme instead of sharing the home/aurora look.

## Site customization system

The admin dashboard includes `/admin/site`, a file-based Site Administration section. It edits `content/site-config.json` and controls:

- Site name, tagline, footer copy, and admin note
- Default light/dark appearance
- Navbar style: `pill`, `minimal`, or `boxed`
- Container width: `standard`, `wide`, or `ultra`
- Card style: `glass`, `minimal`, or `solid`
- Animation level: `calm`, `rich`, or `wild`
- Admin link visibility
- Route theme presets for Home, Projects, Blogs, Writings, Studio, Store, Labs, and About

The public navbar also includes a client-side light/dark toggle that stores the visitor preference in localStorage.

## Navbar responsiveness update
The navbar uses a no-overlap responsive layout:
- Logo remains left aligned.
- Main menu stays centered on wide screens.
- Search stacks under the menu on laptop/tablet widths.
- Pin, theme, and profile/admin controls remain right aligned.
