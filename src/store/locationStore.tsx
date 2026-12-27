import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface ChosenArea {
  id: string
  name: string
}

/** The delivery area picked on the home page. It preselects the address form; it doesn't filter restaurants. */
export const useLocationStore = create<{ area: ChosenArea | null; setArea: (area: ChosenArea | null) => void }>()(
  persist(set => ({ area: null, setArea: area => set({ area }) }), {
    name: 'talabat-area',
    storage: createJSONStorage(() => localStorage),
  })
)
