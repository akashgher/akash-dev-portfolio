---
id: "nextjs-full-stack-mastery"
slug: "nextjs-full-stack-mastery"
title: "Next.js Full-Stack Mastery"
description: "Build production-grade full-stack applications with Next.js 15, Server Components, Server Actions, and advanced caching strategies. Covers authentication, database integration, and deployment."
instructor: "Akash Gher"
duration: "18 hours"
level: "Advanced"
category: "React"
image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80"
url: "https://nextjs.org/learn"
isFree: true
tags: ["Next.js", "React", "Full-Stack", "TypeScript"]
---

# Foundations of Next.js
Understanding the App Router, file conventions, and the rendering paradigm shift.

## What is Next.js & Why It Matters
type: theory
duration: 8
---
# What is Next.js & Why It Matters

Next.js is a **React meta-framework** built by Vercel that gives you production-grade features out of the box — routing, server rendering, bundling, and more.

## The Evolution of React Rendering

| Generation | Approach | Pros | Cons |
|---|---|---|---|
| **Gen 1** | Client-Side SPA | Rich interactivity | Poor SEO, slow initial load |
| **Gen 2** | SSR (getServerSideProps) | Good SEO, fast FCP | Server load, complexity |
| **Gen 3** | ISR / SSG | Fast, cached pages | Stale data, build times |
| **Gen 4** | React Server Components | Best of all worlds | New mental model required |

## Why Next.js 15+?

Next.js embraces **React Server Components** (RSC) as the default. This means:

- **Zero client-side JavaScript** for server components
- **Streaming SSR** with Suspense boundaries
- **Server Actions** replace API routes for mutations
- **Parallel Routes** and **Intercepting Routes** for advanced layouts

```
┌─────────────────────────────────────────┐
│              Browser                     │
│  ┌─────────────────────────────────────┐ │
│  │     Client Components (interactive) │ │
│  │     ┌───────────┐  ┌─────────────┐ │ │
│  │     │  useState  │  │  onClick    │ │ │
│  │     └───────────┘  └─────────────┘ │ │
│  └─────────────────────────────────────┘ │
│  ┌─────────────────────────────────────┐ │
│  │     Server Components (static HTML)  │ │
│  │     No JS bundle • Direct DB access  │ │
│  └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

> **Key Insight**: Server Components are the default in the App Router. You only add `"use client"` when you need interactivity (state, effects, event handlers).

## App Router File Conventions
type: theory
duration: 10
---
# App Router File Conventions

The App Router uses **file-system based routing** with special file names that define behavior.

## Core File Convention Table

| File | Purpose | Renders |
|---|---|---|
| `page.tsx` | Route UI | The visible page content |
| `layout.tsx` | Shared wrapper | Wraps child routes, preserves state |
| `loading.tsx` | Loading UI | Shows during Suspense |
| `error.tsx` | Error boundary | Catches runtime errors |
| `not-found.tsx` | 404 page | When `notFound()` is called |
| `template.tsx` | Re-mounting layout | Like layout but re-mounts on nav |
| `default.tsx` | Parallel route fallback | Default for unmatched parallel slots |

## Folder Structure Example

```
app/
├── layout.tsx          ← Root layout (html, body)
├── page.tsx            ← Home page (/)
├── globals.css
├── blog/
│   ├── page.tsx        ← /blog
│   ├── [slug]/
│   │   ├── page.tsx    ← /blog/my-post
│   │   ├── loading.tsx ← Loading skeleton
│   │   └── error.tsx   ← Error boundary
│   └── layout.tsx      ← Blog-specific layout
├── (marketing)/        ← Route group (no URL segment)
│   ├── about/
│   │   └── page.tsx    ← /about
│   └── pricing/
│       └── page.tsx    ← /pricing
└── api/
    └── webhook/
        └── route.ts    ← API route handler
```

## Route Groups with `(parentheses)`

Route groups let you organize routes without affecting the URL:

```typescript
// app/(shop)/products/page.tsx → /products
// app/(shop)/cart/page.tsx     → /cart
// app/(marketing)/about/page.tsx → /about
```

They share a layout without adding a URL segment.

## Server vs Client Components
type: practice
duration: 12
---
# Server vs Client Components

Understanding when to use each component type is the most important skill in modern Next.js.

## Decision Matrix

| Need | Component Type | Why |
|---|---|---|
| Fetch data | ✅ Server | Direct DB/API access, no waterfalls |
| Access backend resources | ✅ Server | Secrets stay on server |
| `useState` / `useEffect` | ✅ Client | Requires browser APIs |
| Event handlers (onClick) | ✅ Client | DOM events are client-side |
| Browser APIs (localStorage) | ✅ Client | Not available on server |
| Heavy dependencies | ✅ Server | Keep bundle size small |
| Static content | ✅ Server | Zero JS shipped to client |

## Code Example: Composing Both

```tsx
// app/dashboard/page.tsx — SERVER COMPONENT (default)
import { getUser } from "@/lib/db";
import { DashboardChart } from "./chart"; // Client component

export default async function DashboardPage() {
  const user = await getUser(); // Direct DB call!
  
  return (
    <div>
      <h1>Welcome, {user.name}</h1>     {/* Static, no JS */}
      <DashboardChart data={user.stats} /> {/* Interactive */}
    </div>
  );
}
```

```tsx
// app/dashboard/chart.tsx — CLIENT COMPONENT
"use client";

import { useState } from "react";

export function DashboardChart({ data }) {
  const [range, setRange] = useState("7d");
  
  return (
    <div>
      <button onClick={() => setRange("30d")}>30 Days</button>
      <canvas>{/* Chart rendering */}</canvas>
    </div>
  );
}
```

## The Composition Pattern

```
┌──────────────── Server Component ────────────────┐
│                                                    │
│  Data fetching, layout, static content             │
│                                                    │
│  ┌──── Client Component ────┐                      │
│  │  Interactive UI           │                      │
│  │  Event handlers           │                      │
│  │  State management         │                      │
│  └──────────────────────────┘                      │
│                                                    │
│  More static server content below...               │
└────────────────────────────────────────────────────┘
```

> **Practice**: Identify 3 components in your current project that could be server components. What client-side features are they using? Can they be split?

## Quiz: Next.js Fundamentals
type: quiz
duration: 5
---
# Quiz: Next.js Fundamentals

Test your understanding of Next.js core concepts.

**Q1: What is the default component type in the App Router?**
- A) Client Component
- B) Server Component ✓
- C) Hybrid Component
- D) Static Component

**Q2: Which file creates a loading skeleton for a route?**
- A) skeleton.tsx
- B) suspense.tsx
- C) loading.tsx ✓
- D) fallback.tsx

**Q3: What does a route group `(marketing)` do?**
- A) Adds "/marketing" to the URL
- B) Organizes routes without adding a URL segment ✓
- C) Creates a protected route
- D) Enables marketing analytics

**Q4: When should you use `"use client"`?**
- A) For every component
- B) Only for pages
- C) When you need interactivity (state, effects, events) ✓
- D) For components that fetch data

**Q5: Which is NOT a valid App Router file convention?**
- A) page.tsx
- B) layout.tsx
- C) controller.tsx ✓
- D) error.tsx

# Data Fetching & Caching
Master server-side data fetching, caching strategies, and revalidation.

## Fetching Data in Server Components
type: theory
duration: 10
---
# Fetching Data in Server Components

In the App Router, data fetching happens directly in Server Components using `async/await`.

## The Three Fetching Patterns

### 1. Direct Database Access
```typescript
// No API route needed!
import { db } from "@/lib/db";

export default async function ProductsPage() {
  const products = await db.product.findMany();
  return <ProductGrid products={products} />;
}
```

### 2. Fetch API with Caching
```typescript
export default async function WeatherPage() {
  const res = await fetch("https://api.weather.com/current", {
    next: { revalidate: 3600 } // Cache for 1 hour
  });
  const weather = await res.json();
  return <WeatherDisplay data={weather} />;
}
```

### 3. Third-Party SDKs
```typescript
import { stripe } from "@/lib/stripe";

export default async function PricingPage() {
  const prices = await stripe.prices.list();
  return <PricingTable prices={prices.data} />;
}
```

## Caching Behavior Table

| Method | Cache | Revalidate | Use Case |
|---|---|---|---|
| `fetch(url)` | Cached by default | Manual | Static data |
| `fetch(url, { cache: 'no-store' })` | No cache | Every request | Real-time data |
| `fetch(url, { next: { revalidate: 60 } })` | Timed cache | Every 60s | Semi-dynamic |
| `unstable_cache(fn)` | Cached | Tag-based | DB queries |

## Request Deduplication

Next.js automatically deduplicates identical `fetch` requests in a single render pass:

```
Component A: fetch("/api/user") ─┐
                                  ├─ Only 1 request sent!
Component B: fetch("/api/user") ─┘
```

## Server Actions & Mutations
type: practice
duration: 12
---
# Server Actions & Mutations

Server Actions are async functions that run on the server, callable from both Server and Client Components.

## Basic Server Action

```typescript
// app/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function createPost(formData: FormData) {
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  
  await db.post.create({
    data: { title, content }
  });
  
  revalidatePath("/blog"); // Refresh the blog page cache
}
```

## Using in a Form (Server Component)

```tsx
import { createPost } from "./actions";

export default function NewPostPage() {
  return (
    <form action={createPost}>
      <input name="title" placeholder="Post title" required />
      <textarea name="content" placeholder="Write..." required />
      <button type="submit">Publish</button>
    </form>
  );
}
```

## Using in a Client Component

```tsx
"use client";

import { useTransition } from "react";
import { createPost } from "./actions";

export function PostForm() {
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      await createPost(formData);
      // Show success toast, etc.
    });
  };

  return (
    <form action={handleSubmit}>
      <input name="title" disabled={isPending} />
      <button disabled={isPending}>
        {isPending ? "Publishing..." : "Publish"}
      </button>
    </form>
  );
}
```

## Server Actions vs API Routes

| Feature | Server Actions | API Routes |
|---|---|---|
| Progressive enhancement | ✅ Works without JS | ❌ Requires JS |
| Type-safety | ✅ End-to-end | ❌ Manual typing |
| File location | Any file with "use server" | app/api/ only |
| HTTP methods | POST only | GET, POST, PUT, etc. |
| Best for | Mutations (forms) | External APIs, webhooks |

## Quiz: Data Fetching
type: quiz
duration: 5
---
# Quiz: Data Fetching & Caching

**Q1: What is the default caching behavior of `fetch()` in Next.js App Router?**
- A) No caching
- B) Cached indefinitely ✓
- C) Cached for 60 seconds
- D) Cached until page refresh

**Q2: How do you create a Server Action?**
- A) Add `"use server"` directive to the file or function ✓
- B) Create a file in app/api/
- C) Use the `serverAction()` helper
- D) Add `server: true` to the function

**Q3: What does `revalidatePath("/blog")` do?**
- A) Redirects to /blog
- B) Purges the cached data for /blog and re-renders ✓
- C) Pre-renders /blog at build time
- D) Validates the /blog route exists

**Q4: What HTTP method do Server Actions use?**
- A) GET
- B) POST ✓
- C) PUT
- D) PATCH

# Authentication & Middleware
Implement secure auth flows with NextAuth.js and Edge Middleware.

## NextAuth.js v5 Setup
type: theory
duration: 12
---
# NextAuth.js v5 (Auth.js) Setup

NextAuth.js v5 is the standard authentication solution for Next.js applications.

## Architecture Overview

```
┌────────────────────────────────────────────────┐
│                 Your Next.js App                │
│                                                  │
│  ┌─────────────┐    ┌───────────────────┐       │
│  │   Client     │───▶│   /api/auth/*      │       │
│  │  (signIn())  │    │   Route Handlers   │       │
│  └─────────────┘    └────────┬──────────┘       │
│                              │                    │
│                    ┌─────────▼──────────┐        │
│                    │   Auth.js Core      │        │
│                    │   (auth.ts)         │        │
│                    └─────────┬──────────┘        │
│                              │                    │
│         ┌────────────────────┼──────────────┐    │
│         │                    │              │    │
│  ┌──────▼──────┐  ┌─────────▼────┐  ┌─────▼──┐ │
│  │  Credentials │  │    Google     │  │ GitHub │ │
│  │   Provider   │  │   Provider   │  │Provider│ │
│  └─────────────┘  └──────────────┘  └────────┘ │
└────────────────────────────────────────────────┘
```

## Installation & Config

```typescript
// auth.ts
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      async authorize(credentials) {
        // Validate against your database
        const user = await validateUser(credentials);
        return user || null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
});
```

## Session Access Patterns

| Context | Method | Returns |
|---|---|---|
| Server Component | `auth()` | Session or null |
| Client Component | `useSession()` | Session + status |
| Middleware | `auth()` | Session (edge) |
| API Route | `auth()` | Session or null |
| Server Action | `auth()` | Session or null |

## Edge Middleware for Protection
type: practice
duration: 10
---
# Edge Middleware for Route Protection

Middleware runs **before** every request at the Edge, making it perfect for authentication checks.

## Basic Protected Routes

```typescript
// middleware.ts
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isProtected = req.nextUrl.pathname.startsWith("/dashboard");
  
  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(
      new URL("/login", req.url)
    );
  }
  
  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/account/:path*"],
};
```

## Role-Based Access Control

```typescript
export default auth((req) => {
  const role = req.auth?.user?.role;
  const isAdmin = req.nextUrl.pathname.startsWith("/admin");
  
  if (isAdmin && role !== "ADMIN") {
    return NextResponse.redirect(
      new URL("/unauthorized", req.url)
    );
  }
});
```

## Middleware Execution Flow

```
Request → Edge Middleware → Route Handler → Response
              │
              ├─ Check auth token
              ├─ Check role permissions
              ├─ Rate limiting
              ├─ Geolocation redirects
              └─ A/B testing headers
```

> **Practice**: Add middleware to protect the `/account` route, redirecting unauthenticated users to `/login` with a callback URL parameter.

# Deployment & Optimization
Deploy to production with optimized performance and monitoring.

## Performance Optimization
type: theory
duration: 10
---
# Next.js Performance Optimization

## Core Web Vitals Targets

| Metric | Target | What It Measures |
|---|---|---|
| **LCP** | < 2.5s | Largest Contentful Paint |
| **FID** | < 100ms | First Input Delay |
| **CLS** | < 0.1 | Cumulative Layout Shift |
| **INP** | < 200ms | Interaction to Next Paint |
| **TTFB** | < 800ms | Time to First Byte |

## Image Optimization

```tsx
import Image from "next/image";

// ✅ Optimized — auto WebP, lazy loading, sized
<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={630}
  priority  // Above the fold? Add priority
  placeholder="blur"
  blurDataURL={shimmer}
/>

// ❌ Unoptimized — full size, blocks render
<img src="/hero.jpg" alt="Hero" />
```

## Bundle Analysis

```bash
# Analyze your bundle
ANALYZE=true next build
```

## Key Optimization Strategies

1. **Use Server Components** — Reduces client JS bundle
2. **Dynamic Imports** — Code-split heavy components
3. **Image Component** — Automatic WebP, lazy loading
4. **Font Optimization** — `next/font` eliminates layout shift
5. **Route Segments** — `loading.tsx` for instant transitions
6. **Parallel Data Fetching** — `Promise.all()` for concurrent fetches
7. **Streaming** — `<Suspense>` for progressive rendering

## Deploying to Production
type: practice
duration: 8
---
# Deploying to Production

## Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

## Docker Deployment

```dockerfile
FROM node:20-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

## Environment Variables Checklist

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | ✅ | Database connection |
| `NEXTAUTH_SECRET` | ✅ | Auth encryption key |
| `NEXTAUTH_URL` | ✅ | Production URL |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth |
| `STRIPE_SECRET_KEY` | Optional | Payments |

## Pre-Launch Checklist

- [ ] Run `next build` with zero errors
- [ ] Test all Server Actions work
- [ ] Verify environment variables are set
- [ ] Check Lighthouse score > 90
- [ ] Test auth flow end-to-end
- [ ] Verify ISR/revalidation works
- [ ] Set up error monitoring (Sentry)
- [ ] Configure custom domain & SSL

