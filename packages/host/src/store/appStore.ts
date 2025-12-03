import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AppStore {
  user: User | null;
  theme: 'light' | 'dark';
  isLoading: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLoading: (isLoading: boolean) => void;
}

/**
 * Application Store
 * Manages global application state
 */
export const useAppStore = create<AppStore>((set) => ({
  user: null,
  theme: 'light',
  isLoading: false,

  setUser: (user) => set({ user }),
  setTheme: (theme) => set({ theme }),
  setLoading: (isLoading) => set({ isLoading }),
}));
