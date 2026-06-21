export interface StaticPage {
  id: string;
  title: string;
  content: string;
  status: 'active' | 'draft' | string;
  createdAt: string;
}

export const INITIAL_PAGES_DATA: StaticPage[] = [
  { id: "page_1", title: "About Us", content: "We carve minimalist organic premium items for the discerning individual.", status: "active", createdAt: new Date().toISOString() },
  { id: "page_2", title: "Contact Us", content: "Reach out via email or phone at Milano, Italy.", status: "active", createdAt: new Date().toISOString() },
  { id: "page_3", title: "Size Guide", content: "Merino wool knits sizing charts.", status: "draft", createdAt: new Date().toISOString() }
];
