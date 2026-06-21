export interface ThemeConfig {
  id: string;
  name: string;
  status: 'active' | 'draft' | string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
  };
}

export const INITIAL_THEME_DATA: ThemeConfig[] = [
  {
    id: "theme_dawn",
    name: "Dawn Bespoke Tailored Theme",
    status: "active",
    colors: {
      primary: "#18181b",
      secondary: "#3b82f6",
      background: "#ffffff",
      text: "#18181b"
    }
  },
  {
    id: "theme_sensual",
    name: "Sienna Luxe Velvet",
    status: "draft",
    colors: {
      primary: "#450a0a",
      secondary: "#b45309",
      background: "#fffbeb",
      text: "#450a0a"
    }
  }
];
