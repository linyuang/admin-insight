import { create } from "zustand";

// 全局loading
interface LoadingState {
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

export const useGlobalStore = create<LoadingState>((set) => ({
  isLoading: false,
  setIsLoading: (isLoading: boolean) => set(() => ({
    isLoading,
  })),
}))
