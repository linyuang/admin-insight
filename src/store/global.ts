import { create } from "zustand";
import type { UserInfo } from "@/lib/type";

// 全局loading
interface LoadingState {
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  userInfo: UserInfo | undefined;
  setUserInfo: (userInfo: UserInfo) => void;
  removeUserInfo: () => void;
}

export const useGlobalStore = create<LoadingState>((set) => ({
  isLoading: false,
  setIsLoading: (isLoading: boolean) => set(() => ({
    isLoading,
  })),
  userInfo: undefined,
  setUserInfo: (userInfo: UserInfo) => set(() => ({
    userInfo,
  })),
  removeUserInfo: () => set(() => ({
    userInfo: undefined,
  }))
}))
