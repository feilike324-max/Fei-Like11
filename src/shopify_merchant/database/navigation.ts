export interface NavigationMenu {
  id: string;
  title: string;
  items: Array<{ title: string; url: string }>;
}

export const INITIAL_NAVIGATION_DATA: NavigationMenu[] = [
  {
    id: "nav_1",
    title: "Main Navigation",
    items: [
      { title: "Home", url: "/" },
      { title: "Shop All", url: "/collections/all" },
      { title: "About", url: "/pages/about" },
      { title: "Blog", url: "/blogs/news" }
    ]
  },
  {
    id: "nav_2",
    title: "Footer links",
    items: [
      { title: "Privacy Policy", url: "/policies/privacy" },
      { title: "Terms of Service", url: "/policies/terms" },
      { title: "Shipping & Returns", url: "/policies/shipping" }
    ]
  }
];
