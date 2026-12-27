import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import type { UserInfo } from '@/lib/type';


interface Local {
  count: number;
  addCount: () => void;
}

export interface UserState {
  users: UserInfo[],
  addUser: (user: UserInfo) => void,
  deleteUser: (id: string) => void,
  updateUser: (user: UserInfo) => void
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

const storage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    console.log(name, 'has been retrieved')
    return (await get(name)) || null
  },
  setItem: async (name: string, value: string): Promise<void> => {
    console.log(name, 'with value', value, 'has been saved')
    await set(name, value)
  },
  removeItem: async (name: string): Promise<void> => {
    console.log(name, 'has been deleted')
    await del(name)
  },
}

export const useUserStore = create<UserState, [['zustand/persist', unknown]]>(
  persist(
    (set, get) => ({
      users: [],
      addUser: (user) => set(() => ({
        users: [...get().users, user],
      })),
      deleteUser: (id) => set(() => ({
        users: get().users.filter((item) => item.id !== id),
      })),
      updateUser: (user) => set(() => {
        return {
          users: get().users.map((item) => {
            if (item.id === user.id) {
              return { ...user, updateTime: new Date().toISOString() }
            }
            return item
          }),
        }
      }),
    }),
    {
      name: 'user-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => storage), // (optional) by default, 'localStorage' is used
    },
  )
);