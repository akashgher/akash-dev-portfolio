export type SearchItem = {
  title: string;
  href: string;
  type: "project" | "blog" | "writing" | "asset" | "tag";
  summary?: string;
  tags?: string[];
};
