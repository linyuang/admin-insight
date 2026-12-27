import type { StateCreator } from "zustand";
import type { PersistState, LoginState } from '../persist';


export const loginStore: StateCreator<PersistState, [], [], LoginState> = (set, get) => ({
  loginInfos: {},
  setLogin: (login) => set(() => {
    const users = get().users
    const { email } = login
    const user = users.find((item) => item.email === email)
    if (!user) {
      return get()
    }
    const loginInfos = get().loginInfos
    loginInfos[user.id] = { loginDate: new Date().toISOString() }
    return {
      loginInfos
    }
  }),
})