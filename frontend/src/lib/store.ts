import { create } from "zustand";

interface UserProfile {
  name: string;
  role: string;
  avatar: string;
}

interface ERPState {
  activeCompany: string;
  activeRegion: string;
  sidebarCollapsed: boolean;
  theme: "light" | "dark";
  userProfile: UserProfile;
  unreadNotificationsCount: number;
  setCompany: (company: string) => void;
  setRegion: (region: string) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  decrementNotification: () => void;
  clearNotifications: () => void;
}

export const useERPStore = create<ERPState>((set) => ({
  activeCompany: "Cygnus Manufacturing",
  activeRegion: "US-East",
  sidebarCollapsed: false,
  theme: "light",
  userProfile: {
    name: "Ethan Walker",
    role: "Finance Controller",
    avatar: "EW",
  },
  unreadNotificationsCount: 4,
  setCompany: (company) => set({ activeCompany: company }),
  setRegion: (region) => set({ activeRegion: region }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        const root = document.documentElement;
        if (nextTheme === "dark") root.classList.add("dark");
        else root.classList.remove("dark");
      }
      return { theme: nextTheme };
    }),
  setTheme: (theme) =>
    set(() => {
      if (typeof window !== "undefined") {
        const root = document.documentElement;
        if (theme === "dark") root.classList.add("dark");
        else root.classList.remove("dark");
      }
      return { theme };
    }),
  decrementNotification: () =>
    set((state) => ({
      unreadNotificationsCount: Math.max(0, state.unreadNotificationsCount - 1),
    })),
  clearNotifications: () => set({ unreadNotificationsCount: 0 }),
}));
