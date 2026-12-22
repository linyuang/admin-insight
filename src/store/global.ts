import { create, type StateCreator } from "zustand";

// 主题切换
interface ThemeState {
  theme: string;
  setLight: () => void;
  setDark: () => void;
}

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

const themeState: StateCreator<
  ThemeState & SidebarState & LoadingState,
  [],
  [],
  ThemeState
> = (set) => ({
  theme: 'light',
  setLight: () => set(() => ({
    theme: 'light',
  })),
  setDark: () => set(() => ({
    theme: 'dark',
  })),
})

const sidebarState: StateCreator<
  ThemeState & SidebarState & LoadingState,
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
  ThemeState & SidebarState & LoadingState,
  [],
  [],
  LoadingState
> = (set) => ({
  isLoading: false,
  setIsLoading: (isLoading: boolean) => set(() => ({
    isLoading,
  })),
})

export const useGlobalStore = create<ThemeState & SidebarState & LoadingState>((...args) => ({
  ...themeState(...args),
  ...sidebarState(...args),
  ...loadingState(...args),
}))
