import { create } from 'zustand'

/** The drawer is mounted once in `_app`, so any page or header can open it. */
export const useCartUi = create<{ isOpen: boolean; open: () => void; close: () => void }>()(set => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}))
