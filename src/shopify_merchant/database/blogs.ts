export interface BlogPost {
  id: string;
  title: string;
  content: string;
  status: 'active' | 'draft' | string;
  createdAt: string;
}

export const INITIAL_BLOGS_DATA: BlogPost[] = [
  { id: "post_1", title: "Caring for Tuscan Leather", content: "Learn how to keep your vegetable-tanned full grain calfskin supple and rich for generations.", status: "active", createdAt: "2026-06-18" },
  { id: "post_2", title: "Summer Cashmere Styling Guide", content: "Oversized knitted cashmere for cool Mediterranean summer evenings.", status: "active", createdAt: "2026-06-19" },
  { id: "post_3", title: "Sustainable Scent Botanicals", content: "Hand pouring essential soy candles with local cedar and fig oils.", status: "draft", createdAt: "2026-06-20" }
];
