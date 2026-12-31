import { create } from 'zustand';

export type ToastTone = 'maroon' | 'success' | 'info';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
  durationMs: number;
}

interface UIState {
  activeTab: string;
  isComponentShowcaseOpen: boolean;
  toast: ToastMessage | null;
  setActiveTab: (tab: string) => void;
  setComponentShowcaseOpen: (open: boolean) => void;
  showToast: (text: string, tone?: ToastTone, durationMs?: number) => void;
  hideToast: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeTab: 'index',
  isComponentShowcaseOpen: false,
  toast: null,
  setActiveTab: (tab) => set({ activeTab: tab }),
  setComponentShowcaseOpen: (open) => set({ isComponentShowcaseOpen: open }),
  showToast: (text, tone = 'maroon', durationMs = 2600) =>
    set({
      toast: {
        id: Date.now(),
        text,
        tone,
        durationMs,
      },
    }),
  hideToast: () => set({ toast: null }),
}));
