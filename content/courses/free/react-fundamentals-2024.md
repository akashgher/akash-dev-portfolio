---
id: "react-fundamentals-2024"
slug: "react-fundamentals-2024"
title: "React Fundamentals — Zero to Hero"
description: "Master React from scratch. Learn hooks, context, suspense, concurrent features, and build 5 real-world projects. Perfect for developers transitioning from vanilla JavaScript."
instructor: "Akash Gher"
duration: "12 hours"
level: "Beginner"
category: "React"
image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80"
url: "https://react.dev/learn"
isFree: true
tags: ["React", "JavaScript", "Hooks", "Components"]
---

# React Core Concepts
JSX, components, props, and the component lifecycle.

## JSX & Component Basics
type: theory
duration: 10
---
# JSX & Component Basics

React uses **JSX** — a syntax extension that lets you write HTML-like code in JavaScript.

## JSX Under the Hood

```tsx
// What you write:
const element = <h1 className="title">Hello World</h1>;

// What it compiles to:
const element = React.createElement(
  'h1',
  { className: 'title' },
  'Hello World'
);
```

## Function Components

```tsx
// Simple component
function Greeting({ name }: { name: string }) {
  return <h1>Hello, {name}!</h1>;
}

// Arrow function style
const Greeting = ({ name }: { name: string }) => (
  <h1>Hello, {name}!</h1>
);

// Usage
<Greeting name="Developer" />
```

## JSX Rules

| Rule | Example | Why |
|---|---|---|
| Single root element | Wrap in `<div>` or `<>` | JSX compiles to one expression |
| Close all tags | `<img />` not `<img>` | XML syntax requirement |
| camelCase props | `className` not `class` | JS property names |
| Expressions in `{}` | `{user.name}` | Embed any JS expression |
| No statements | No `if/for` directly | Use ternary or `.map()` |

## Conditional Rendering

```tsx
function Status({ isOnline }: { isOnline: boolean }) {
  return (
    <div>
      {/* Ternary */}
      {isOnline ? <span>🟢 Online</span> : <span>🔴 Offline</span>}
      
      {/* Short-circuit */}
      {isOnline && <span>Available for chat</span>}
    </div>
  );
}
```

## Rendering Lists

```tsx
function TodoList({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
```

> **Always provide a unique `key` prop** when rendering lists. Use IDs over indexes when possible.

## Props & Component Composition
type: practice
duration: 10
---
# Props & Component Composition

Props are how data flows **down** from parent to child components.

## Props Flow Diagram

```
┌─────── App ───────┐
│  state: users      │
│                     │
│  ┌── UserList ───┐  │
│  │  props: users  │  │
│  │               │  │
│  │  ┌─ Card ──┐  │  │
│  │  │ user    │  │  │
│  │  │ onClick │  │  │
│  │  └─────────┘  │  │
│  └───────────────┘  │
└─────────────────────┘

Props flow DOWN ⬇️
Events flow UP ⬆️
```

## TypeScript Props

```tsx
// Define prop types
interface ButtonProps {
  label: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

function Button({ 
  label, 
  variant = "primary", 
  size = "md", 
  disabled = false,
  onClick,
  children 
}: ButtonProps) {
  return (
    <button 
      className={`btn btn-${variant} btn-${size}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children || label}
    </button>
  );
}
```

## Children Pattern

```tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <div className="card-body">{children}</div>
    </div>
  );
}

// Usage
<Card title="Dashboard">
  <p>Any content goes here!</p>
  <Chart data={data} />
</Card>
```

## Composition vs Inheritance

| Pattern | React Way | Why |
|---|---|---|
| Specialization | Props & children | More flexible |
| Extension | Composition | Avoids deep hierarchies |
| Shared logic | Custom hooks | Reusable across components |
| Variants | Props (variant="x") | Single component, many faces |

> **Practice**: Create a reusable `Modal` component that accepts `title`, `isOpen`, `onClose`, and `children` props.

## Quiz: React Basics
type: quiz
duration: 5
---
# Quiz: React Core Concepts

**Q1: What does JSX compile to?**
- A) HTML strings
- B) React.createElement() calls ✓
- C) DOM nodes directly
- D) Template literals

**Q2: Why do list items need a `key` prop?**
- A) For CSS styling
- B) For React's diffing algorithm to efficiently update the DOM ✓
- C) For SEO purposes
- D) It's optional

**Q3: How do you conditionally render in JSX?**
- A) if/else statements directly
- B) Ternary expressions or && operator ✓
- C) switch statements
- D) for loops

**Q4: What's the correct way to pass a click handler?**
- A) `onClick={handleClick()}` — calls immediately ❌
- B) `onClick={handleClick}` ✓
- C) `onClick="handleClick"`
- D) `click={handleClick}`

# State & Hooks
Master useState, useEffect, useRef, and custom hooks.

## useState Deep Dive
type: theory
duration: 12
---
# useState Deep Dive

`useState` is React's primary hook for managing component-level state.

## Basic Usage

```tsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(prev => prev - 1)}>-</button>
    </div>
  );
}
```

## State Update Patterns

| Pattern | Code | When |
|---|---|---|
| Direct value | `setState(5)` | Setting a known value |
| Updater function | `setState(prev => prev + 1)` | Based on previous state |
| Object spread | `setState({ ...prev, name: "new" })` | Updating objects |
| Array methods | `setState([...prev, newItem])` | Adding to arrays |

## Common State Patterns

```tsx
// Object state
const [user, setUser] = useState({ name: "", email: "" });
setUser(prev => ({ ...prev, name: "Alice" }));

// Array state
const [items, setItems] = useState<string[]>([]);
setItems(prev => [...prev, "new item"]);        // Add
setItems(prev => prev.filter(i => i !== "old")); // Remove
setItems(prev => prev.map(i =>                   // Update
  i.id === targetId ? { ...i, done: true } : i
));

// Toggle state
const [isOpen, setIsOpen] = useState(false);
setIsOpen(prev => !prev);
```

## State Batching

React 18+ automatically batches multiple state updates:

```tsx
function handleClick() {
  setCount(c => c + 1);  // ─┐
  setFlag(f => !f);       //  ├─ Only ONE re-render!
  setName("updated");     // ─┘
}
```

> **Rule**: Always use the **updater function** pattern (`prev => ...`) when the new state depends on the previous state. This avoids stale closure bugs.

## useEffect & Side Effects
type: theory
duration: 12
---
# useEffect & Side Effects

`useEffect` synchronizes your component with external systems (APIs, DOM, timers, etc.).

## Effect Lifecycle

```
Component Mounts
     │
     ▼
┌─ useEffect runs ─┐
│  (setup function) │
└──────────────────┘
     │
Component Updates (deps change)
     │
     ▼
┌─ Cleanup runs ───┐
│  (return function)│
└──────────────────┘
     │
     ▼
┌─ useEffect runs ─┐
│  (setup function) │
└──────────────────┘
     │
Component Unmounts
     │
     ▼
┌─ Cleanup runs ───┐
│  (final cleanup)  │
└──────────────────┘
```

## Dependency Array Patterns

| Deps | When It Runs | Use Case |
|---|---|---|
| `[]` (empty) | Mount only | Initial fetch, subscriptions |
| `[a, b]` | When a or b change | Reactive to specific values |
| No array | Every render | Rarely needed (avoid) |

## Common Patterns

```tsx
// 1. Fetch data on mount
useEffect(() => {
  async function loadData() {
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(data);
  }
  loadData();
}, []);

// 2. Subscribe to events
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === "Escape") setIsOpen(false);
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
}, []);

// 3. Sync with external store
useEffect(() => {
  const unsubscribe = store.subscribe((state) => {
    setLocalState(state);
  });
  return unsubscribe;
}, []);

// 4. Debounced search
useEffect(() => {
  const timer = setTimeout(() => {
    searchAPI(query);
  }, 300);
  return () => clearTimeout(timer);
}, [query]);
```

> **Key Rule**: Effects are for **synchronization**, not for transforming data. If you can compute something from props or state, do it during render, not in an effect.

## Custom Hooks
type: practice
duration: 10
---
# Custom Hooks

Custom hooks let you extract reusable stateful logic from components.

## Rules of Hooks

1. Only call hooks at the **top level** (no loops, conditions, nested functions)
2. Only call hooks from **React functions** (components or custom hooks)
3. Name custom hooks starting with **`use`**

## Example: useLocalStorage

```tsx
function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}

// Usage
const [theme, setTheme] = useLocalStorage("theme", "dark");
```

## Example: useDebounce

```tsx
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// Usage
const [search, setSearch] = useState("");
const debouncedSearch = useDebounce(search, 300);
```

## Example: useMediaQuery

```tsx
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

// Usage
const isMobile = useMediaQuery("(max-width: 768px)");
```

> **Practice**: Create a `useWindowSize` hook that returns `{ width, height }` and updates on resize.

# Context & State Management
Share state across components with React Context and patterns.

## React Context API
type: theory
duration: 10
---
# React Context API

Context provides a way to pass data through the component tree without prop drilling.

## When to Use Context

```
WITHOUT Context (Prop Drilling):

App → Layout → Sidebar → Menu → MenuItem → ThemeIcon
                                              ↑
                                    theme prop passed
                                    through 5 levels!

WITH Context:

App (ThemeProvider)
 ├─ Layout
 │   └─ Sidebar
 │       └─ Menu
 │           └─ MenuItem
 │               └─ ThemeIcon ← useContext(ThemeContext) ✓
```

## Creating & Using Context

```tsx
// 1. Create context
const ThemeContext = createContext<{
  theme: "light" | "dark";
  toggle: () => void;
}>({ theme: "dark", toggle: () => {} });

// 2. Create provider
function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  
  const toggle = () => setTheme(t => t === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

// 3. Create custom hook
function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be within ThemeProvider");
  return context;
}

// 4. Use in any child component
function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>Current: {theme}</button>;
}
```

## Context vs Props vs State Management

| Approach | Best For | Drawbacks |
|---|---|---|
| Props | Direct parent-child data | Drilling in deep trees |
| Context | Theme, auth, locale | Re-renders all consumers |
| Zustand/Jotai | Complex app state | Extra dependency |
| URL state | Filters, pagination | Limited to serializable |
| Server state | API data | Needs React Query / SWR |

## Quiz: Hooks & State
type: quiz
duration: 5
---
# Quiz: Hooks & State Management

**Q1: When should you use the updater function with setState?**
- A) Always
- B) When the new state depends on the previous state ✓
- C) Only with objects
- D) Never

**Q2: What does an empty dependency array `[]` in useEffect do?**
- A) Runs on every render
- B) Runs only on mount ✓
- C) Never runs
- D) Runs on unmount

**Q3: What naming convention must custom hooks follow?**
- A) Start with "hook"
- B) Start with "use" ✓
- C) Start with "custom"
- D) Any name

**Q4: What problem does React Context solve?**
- A) Performance optimization
- B) Prop drilling — passing data through many component levels ✓
- C) Server-side rendering
- D) Code splitting

# Advanced Patterns
Performance optimization, patterns, and production-ready React.

## Performance: memo, useMemo, useCallback
type: theory
duration: 12
---
# React Performance Optimization

## When to Optimize

> **Rule of Thumb**: Don't optimize prematurely. Use React DevTools Profiler to find actual bottlenecks first.

## The Three Memoization Tools

| Tool | Memoizes | Use Case |
|---|---|---|
| `React.memo()` | Component output | Prevent re-render if props unchanged |
| `useMemo()` | Computed value | Expensive calculations |
| `useCallback()` | Function reference | Stable callback for child components |

## React.memo

```tsx
const ExpensiveList = React.memo(function ExpensiveList({ 
  items 
}: { items: Item[] }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
});
// Only re-renders if 'items' reference changes
```

## useMemo

```tsx
function Analytics({ data }: { data: number[] }) {
  // Only recalculates when 'data' changes
  const stats = useMemo(() => ({
    avg: data.reduce((a, b) => a + b, 0) / data.length,
    max: Math.max(...data),
    min: Math.min(...data),
  }), [data]);

  return <StatsDisplay stats={stats} />;
}
```

## useCallback

```tsx
function Parent() {
  const [count, setCount] = useState(0);

  // Stable reference — won't cause child re-render
  const handleClick = useCallback(() => {
    setCount(c => c + 1);
  }, []);

  return <MemoizedChild onClick={handleClick} />;
}
```

## Performance Checklist

- [ ] Profile before optimizing
- [ ] Use React.memo for expensive pure components
- [ ] Use useMemo for expensive computations
- [ ] Use useCallback for callbacks passed to memoized children
- [ ] Virtualize long lists (react-virtual)
- [ ] Lazy load routes and heavy components
- [ ] Use Suspense boundaries strategically

## Error Boundaries & Suspense
type: practice
duration: 8
---
# Error Boundaries & Suspense

## Error Boundaries

Error boundaries catch JavaScript errors in their child component tree.

```tsx
"use client";

import { Component, ReactNode } from "react";

interface Props { children: ReactNode; fallback?: ReactNode }
interface State { hasError: boolean; error?: Error }

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-card">
          <h2>Something went wrong</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

## Suspense for Loading States

```tsx
import { Suspense } from "react";

function App() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Suspense fallback={<Skeleton />}>
        <AsyncUserProfile />
      </Suspense>
      <Suspense fallback={<ChartSkeleton />}>
        <AsyncAnalytics />
      </Suspense>
    </div>
  );
}
```

## Combining Both

```
┌────── ErrorBoundary ──────┐
│                             │
│  ┌──── Suspense ─────────┐ │
│  │  Loading... → Content  │ │
│  └────────────────────────┘ │
│                             │
│  If error → Fallback UI    │
└─────────────────────────────┘
```

> **Practice**: Wrap your app's main content area with both an ErrorBoundary and Suspense boundary.

