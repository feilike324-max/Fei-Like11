import { create } from 'zustand';

interface PanelState {
  isOpen: boolean;
  panelType: string | null;
  selectedItemId: string | null;
  togglePreview: (panelType: string, selectedItemId: string) => void;
  closePreview: () => void;
}

export const usePanelStore = create<PanelState>((set) => ({
  isOpen: false,
  panelType: null,
  selectedItemId: null,
  togglePreview: (panelType, selectedItemId) => set((state) => {
    // If clicking same item, toggle. If clicking different, open.
    const isSameItem = state.panelType === panelType && state.selectedItemId === selectedItemId;
    return {
      isOpen: isSameItem ? !state.isOpen : true,
      panelType: isSameItem && state.isOpen ? null : panelType,
      selectedItemId: isSameItem && state.isOpen ? null : selectedItemId,
    };
  }),
  closePreview: () => set({
    isOpen: false,
    panelType: null,
    selectedItemId: null
  })
}));
