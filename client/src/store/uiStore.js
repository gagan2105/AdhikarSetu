import { create } from 'zustand';

export const useUiStore = create((set) => ({
  activeFlow: 'eligibility', // 'eligibility' or 'rejection'
  toasts: [],

  setActiveFlow: (flow) => set({ activeFlow: flow }),

  addToast: (message, type = 'info') => {
    const id = Date.now().toString() + Math.random().toString();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }]
    }));

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id)
      }));
    }, 4000);
  },

  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id)
  }))
}));
