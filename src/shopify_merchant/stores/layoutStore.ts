import { create } from 'zustand';

interface LayoutState {
  currentTab: string;
  isQuickNavOpen: boolean;
  setCurrentTab: (tab: string) => void;
  toggleQuickNav: (open: boolean) => void;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  currentTab: 'home',
  isQuickNavOpen: false,
  setCurrentTab: (tab) => set({ currentTab: tab }),
  toggleQuickNav: (open) => set({ isQuickNavOpen: open })
}));
