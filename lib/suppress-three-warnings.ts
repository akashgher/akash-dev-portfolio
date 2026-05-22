/** Filters known upstream Three/R3F deprecation noise in development. */
export function suppressKnownThreeWarnings() {
  if (typeof window === "undefined") return () => {};
  const originalWarn = console.warn;
  console.warn = (...args: unknown[]) => {
    const first = args[0];
    if (
      typeof first === "string" &&
      first.includes("THREE.Clock") &&
      first.includes("deprecated")
    ) {
      return;
    }
    originalWarn.apply(console, args as Parameters<typeof console.warn>);
  };
  return () => {
    console.warn = originalWarn;
  };
}
