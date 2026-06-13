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

export function parseMarkdownTables(content: string): string {
  const lines = content.split('\n');
  const processedLines: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Check if this is the start of a table
    const nextLine = lines[i + 1];
    const isHeader = line.includes('|');
    const isSeparator = nextLine && /^[\s|:-]+$/.test(nextLine) && nextLine.includes('-') && nextLine.includes('|');

    if (isHeader && isSeparator) {
      // Parse table header
      const headerCells = line.split('|').map(c => c.trim()).filter((c, idx, arr) => {
        if (idx === 0 && c === '') return false;
        if (idx === arr.length - 1 && c === '') return false;
        return true;
      });

      const alignments = nextLine.split('|').map(c => c.trim()).filter((c, idx, arr) => {
        if (idx === 0 && c === '') return false;
        if (idx === arr.length - 1 && c === '') return false;
        return true;
      }).map(c => {
        if (c.startsWith(':') && c.endsWith(':')) return 'center';
        if (c.endsWith(':')) return 'right';
        if (c.startsWith(':')) return 'left';
        return '';
      });

      let tableHtml = '<div className="overflow-x-auto my-6">\n<table>\n  <thead>\n    <tr>\n';
      
      headerCells.forEach((cell, idx) => {
        const align = alignments[idx] ? ` align="${alignments[idx]}"` : '';
        tableHtml += `      <th${align}>${cell}</th>\n`;
      });
      tableHtml += '    </tr>\n  </thead>\n  <tbody>\n';

      // Skip header and separator lines
      i += 2;

      while (i < lines.length && lines[i].includes('|')) {
        const bodyLine = lines[i];
        const bodyCells = bodyLine.split('|').map(c => c.trim()).filter((c, idx, arr) => {
          if (idx === 0 && c === '') return false;
          if (idx === arr.length - 1 && c === '') return false;
          return true;
        });

        tableHtml += '    <tr>\n';
        bodyCells.forEach((cell, idx) => {
          const align = alignments[idx] ? ` align="${alignments[idx]}"` : '';
          tableHtml += `      <td${align}>${cell}</td>\n`;
        });
        tableHtml += '    </tr>\n';
        i++;
      }

      tableHtml += '  </tbody>\n</table>\n</div>';
      processedLines.push(tableHtml);
    } else {
      processedLines.push(line);
      i++;
    }
  }

  return processedLines.join('\n');
}

export function isSlowNetwork(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const conn = (navigator as any).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  const type = conn.effectiveType;
  if (type === "2g" || type === "3g") return true;
  if (conn.rtt && conn.rtt > 150) return true;
  return false;
}

