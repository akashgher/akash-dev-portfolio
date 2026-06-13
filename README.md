# Akash Interactive - Premium File-Based Portfolio, Studio, & Store

[![Next.js](https://img.shields.io/badge/Next.js-15+-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Database--Auth--Storage-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-black?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=for-the-badge)](LICENSE)

A production-ready, high-performance **Full-Stack Creative Developer Portfolio, Game Studio, and Asset Marketplace** built by **Akash Sharma**. Engineered with Next.js 15+, React 19, Tailwind CSS v4, Framer Motion, Three.js, and Supabase.

This repository demonstrates advanced creative frontend engineering, custom WebGL/3D render loops, smart browser caching, and zero-overhead file-based content operations.

---

## The Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Core** | Next.js 15+ (App Router), React 19, TypeScript, PostCSS |
| **Styling & Motion** | Tailwind CSS v4 (native CSS variables configuration), Framer Motion |
| **3D Rendering** | Three.js, React Three Fiber (R3F), `@react-three/drei` |
| **Database & CMS** | Git-backed flat JSON/MDX content files + IndexedDB local caching |
| **Auth & Backend** | NextAuth.js v5 (Auth.js Beta), Supabase (Auth, DB, & Storage APIs) |
| **Payments** | Stripe Checkout integration |

---

## Key Engineering & Performance Optimizations
Designed to meet strict Core Web Vitals and deliver a cinematic, lightning-fast UX:

### 1. 0ms Client-Side Route Transitions
* **Next.js Router Caching:** Configured Next.js's router cache (`experimental.staleTimes`) to hold dynamic routes for 3 minutes and static routes for 5 minutes. Already visited pages render instantly from the browser cache without initiating server request round-trips.
* **Per-Request Data Cache:** Wrapped file system read calls and MDX parsing with `React.cache()` to memoize database and disk operations during a single server-side rendering pass.

### 2. Visibility-Based Lazy Rendering
* **DOM Deferral:** Created a `<LazyCard>` component using the browser's `IntersectionObserver` API. Grid items, list elements, and horizontal showcases load light skeletons off-screen and render heavy UI modules only when they approach the viewport, keeping initial render times negligible.
* **Labs Tab Deferral:** Postponed rendering of inactive tab content ("Web Apps", "Courses", "Resources") and delayed database API fetches by 1.5s to clear the main thread for the initial render.

### 3. Network Connection-Aware Loading
* **Smart Connection Detection:** Implemented an `isSlowNetwork()` utility that queries the browser Network Information API (`navigator.connection`) for Data Saver modes, low-speed networks (2G/3G), or high latency (>150ms).
* **Adaptive Skeletons:** Slices transitional card loading skeletons only for slow networks; fast networks transition states instantly without artificial rendering delays.

### 4. 0% Idle CPU Saturn 3D Canvas
* **Frame Loop Sleep:** The WebGL Three.js canvas runs on a smart render loop that automatically pauses drawing (`frameloop="never"`) when the user minimizes the tab, scrolls past the canvas, or opens the active chat overlay. This reduces background CPU usage from **~40% to exactly 0%**.
* **Deferred Initialization:** Postpones loading the WebGL context by 1.5 seconds after page hydration to prioritize rendering readable page content.
* **Geometry LOD Simplification:** Simplified subdivisions on Saturn's rings and moon spheres by 40% to guarantee fluid 60 FPS performance on mid-range and mobile devices.

### 5. Bundle Size Reduction
* **Dynamic Imports:** Code-split the heavy Three.js canvas widget and Chat client out of the critical rendering path using Next.js `dynamic(..., { ssr: false })`. This removed 79KB from the initial page payload, maximizing PageSpeed scores.

---

## Core Architecture

```txt
├── app/                     # Next.js App Router Pages & API routes
│   ├── admin/               # Protected Admin platform pages
│   ├── api/                 # API Routes (Auth, stripe, uploads)
│   └── labs/                # Course Viewer & WebGL sandbox pages
├── components/              # Reusable UI & custom feature modules
├── content/                 # Git-backed flat content CMS (database-free)
│   ├── blogs/               # MDX blog posts
│   ├── casestudies/         # MDX case studies
│   ├── writings/            # MDX design notes
│   ├── products/            # JSON store products
│   └── site-config.json     # Editable global site settings
├── lib/                     # Utilities, local IndexedDB controllers, & Supabase wrappers
└── public/                  # Static assets & 3D models
```

---

## Proprietary Custom License

This project is protected by a proprietary **All Rights Reserved** license.
* Source code is made public exclusively for code review, architectural inspection, and educational evaluation.
* Copying, modifications, commercial use, or redistribution of this code, course content, or assets without authorization is strictly prohibited.

---

## How to Run Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Create a `.env` file in the root directory:
```env
AUTH_SECRET="your-random-32-character-secret"
AUTH_URL="http://localhost:3000/api/auth"
NEXTAUTH_URL="http://localhost:3000/api/auth"

# Admin Dashboard Access
ADMIN_EMAIL="admin@sky.in"
ADMIN_PASSWORD="admin"

# Supabase Configurations
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="your-anon-key"

# Stripe (Optional)
STRIPE_SECRET_KEY=""
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
To access the admin panel, navigate to `/admin` and log in with your configured environment credentials.

### 4. Build for Production
```bash
npm run build
npm run start
```
