import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  role: string;
  fullName: string;
  phoneNumber: string;
  address?: string;
  state?: string;
  city?: string;
  pincode?: string;
  nearbyFamousPlace?: string;
  photoURL?: string;
  updatedAt?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User | null, token: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

interface ThemeState {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      isDarkMode: true,
      toggleTheme: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
    }),
    {
      name: 'theme-storage',
    }
  )
);

interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

interface SocialState {
  links: SocialLink[];
  setLinks: (links: SocialLink[]) => void;
}

export const useSocialStore = create<SocialState>((set) => ({
  links: [],
  setLinks: (links) => set({ links }),
}));

interface OrderState {
  orderCount: number;
  setOrderCount: (count: number) => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orderCount: 0,
  setOrderCount: (count) => set({ orderCount: count }),
}));
