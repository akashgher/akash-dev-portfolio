/** Extract h2/h3/h4 headings from raw MDX string — server-safe, no React hooks. */
export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3 | 4;
};

export function extractTocItems(content: string): TocItem[] {
  const lines = content.split("\n");
  const items: TocItem[] = [];
  const slugCount: Record<string, number> = {};

  for (const line of lines) {
    const m = line.match(/^(#{2,4})\s+(.+)$/);
    if (!m) continue;
    const level = m[1].length as 2 | 3 | 4;
    const raw = m[2].replace(/`[^`]*`/g, "").trim();
    let id = raw
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
    slugCount[id] = (slugCount[id] || 0) + 1;
    if (slugCount[id] > 1) id = `${id}-${slugCount[id] - 1}`;
    items.push({ id, text: raw, level });
  }
  return items;
}
