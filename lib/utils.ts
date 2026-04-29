export function cn(...classes: Array<string | false | null | undefined>) { return classes.filter(Boolean).join(" "); }
export function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }
export function money(cents: number, currency = "usd") { return new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100); }
