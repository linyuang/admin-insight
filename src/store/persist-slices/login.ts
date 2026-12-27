import type { StateCreator } from "zustand";
import type { PersistState, LoginState } from '../persist';
import type { UserInfo } from "@/lib/type";


export const loginStore: StateCreator<PersistState, [], [], LoginState> = (set, get) => ({
  loginInfos: {},
  setLogin: (user: UserInfo) => set(() => {
    const loginInfos = get().loginInfos
    loginInfos[user.id] = { loginDate: new Date().toISOString() }
    return {
      loginInfos
    }
  }),
  setLogout: (id: UserInfo['id']) => set(() => {
    const loginInfos = get().loginInfos
    delete loginInfos[id]
    return {
      loginInfos
    }
  })
})