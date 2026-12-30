import type { UserInfo, UserLog } from '@/lib/type';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from './persist-storage';
import { userStore } from './persist-slices/user';
import { loginStore } from './persist-slices/login';

export interface UserState {
  users: UserInfo[],
  userLogs: UserLog[],
  addUser: (user: UserInfo) => void,
  deleteUser: (id: string) => void,
  updateUser: (user: UserInfo) => void,
  addUserLog: (log: UserLog) => void
}

interface LoginInfo {
  loginDate: string;
}
type LoginInfos = Record<UserInfo['id'], LoginInfo>
export interface LoginState {
  loginInfos: LoginInfos,
  setLogin: (user: UserInfo) => void,
  setLogout: (id: UserInfo['id']) => void
}

export interface PersistState extends UserState, LoginState { };

export const useAppStore = create<PersistState, [['zustand/persist', unknown]]>(
  persist(
    (...args) => ({
      ...userStore(...args),
      ...loginStore(...args)
    }),
    {
      name: 'user-storage', // 存储项名称，必须唯一
      storage: createJSONStorage(() => storage), // 返回数据储存器
      partialize: (state) => ({ // ★ 只持久化数据，不持久化函数
        users: state.users,
        userLogs: state.userLogs,
        loginInfos: state.loginInfos
      })
    }
  )
)

// 等待 `useAppStore` 持久化数据从 IndexedDB 异步水合回内存。
// store 是持久化 + 异步存储, 页面刚加载时 getState() 拿到的可能是空数组,
// 只有水合完成后的数据才是"上次会话"的完整数据
export const waitForHydration = (): Promise<void> => {
  // 若水合已完成, 直接返回
  if (useAppStore.persist.hasHydrated()) {
    return Promise.resolve()
  }
  // 否则订阅"水合完成"事件, 完成后 resolve, 并立即取消订阅
  return new Promise((resolve) => {
    const unsub = useAppStore.persist.onFinishHydration(() => {
      unsub()
      resolve()
    })
  })
}