import { create, type StateCreator } from "zustand";

// 侧边栏折叠
interface SidebarState {
  isCollapsed: boolean;
  setIsCollapsed: (isCollapsed: boolean) => void;
}

// 全局loading
interface LoadingState {
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

const sidebarState: StateCreator<
  SidebarState & LoadingState,
  [],
  [],
  SidebarState
> = (set) => ({
  isCollapsed: false,
  setIsCollapsed: (isCollapsed: boolean) => set(() => ({
    isCollapsed,
  })),
})

const loadingState: StateCreator<
  SidebarState & LoadingState,
  [],
  [],
  LoadingState
> = (set) => ({
  isLoading: false,
  setIsLoading: (isLoading: boolean) => set(() => ({
    isLoading,
  })),
})

export const useGlobalStore = create<SidebarState & LoadingState>((...args) => ({
  ...sidebarState(...args),
  ...loadingState(...args),
}))
