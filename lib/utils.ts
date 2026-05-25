export function cn(...classes: Array<string | false | null | undefined>) { return classes.filter(Boolean).join(" "); }
export function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }
const EXCHANGE_RATES: Record<string, number> = {
  inr: 83.5, // 1 USD = 83.5 INR
};

export function detectUserCurrency(): { code: string; locale: string } {
  if (typeof Intl === 'undefined') return { code: 'usd', locale: 'en-US' };
  
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const isIndia = timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta';
  
  if (isIndia) return { code: 'inr', locale: 'en-IN' };
  return { code: 'usd', locale: 'en-US' };
}

export function money(cents: number, originalCurrency = "usd") {
  const { code: targetCurrency, locale } = detectUserCurrency();
  let amount = cents / 100;

  // Convert if target is different from original (and we have a rate)
  if (originalCurrency.toLowerCase() === 'usd' && targetCurrency === 'inr') {
    amount = amount * EXCHANGE_RATES.inr;
  } else if (originalCurrency.toLowerCase() === 'inr' && targetCurrency === 'usd') {
    amount = amount / EXCHANGE_RATES.inr;
  }

  return new Intl.NumberFormat(locale, { 
    style: "currency", 
    currency: targetCurrency,
    maximumFractionDigits: 0 // Indian users usually prefer whole numbers for products
  }).format(amount);
}
export function readingTime(content: string) {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).length;
  const time = Math.ceil(words / wordsPerMinute);
  return time;
}

export function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
