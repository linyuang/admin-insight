import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';


interface Local {
  count: number;
  addCount: () => void;
}

export type NullableRecord<T extends keyof any | null, V> = Record<Exclude<T, null>, V> & { null: V }

// 性别, 0: 男, 1: 女, null: 未知
export type Sex = 0 | 1 | null
// 学历, 0:小学, 1:初中, 2:高中, 3:大专, 4:本科, 5:硕士, 6:博士, 7:其他
export type Education = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | null

export interface UserInfo {
  name: string;
  age: number;
  email: string;
  sex: Sex;
  education: Education;
  job: string;
  introduction: string;
  phone: string;
  address: string;
  wechat: string;
  id: string;
  createTime: string;
  updateTime?: string;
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