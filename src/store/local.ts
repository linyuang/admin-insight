import { create } from "zustand";
import { persist, createJSONStorage } from 'zustand/middleware';


interface Local {
  count: number;
  addCount: () => void;
}

export const useLocalStore = create<Local, [['zustand/persist', unknown]]>(
  persist(
    (set, get) => ({
      count: 0,
      addCount: () => set(() => ({
        count: get().count + 1,
      })),
    }),
    {
      name: 'count-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => sessionStorage), // (optional) by default, 'localStorage' is used
    },
  )
);