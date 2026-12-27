import type { StateCreator } from "zustand";
import type { PersistState, UserState } from "../persist";

export const userStore: StateCreator<PersistState, [], [], UserState> = (set, get) => ({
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
});