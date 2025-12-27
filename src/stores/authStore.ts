import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CookieInfo {
  domain: string;
  key: string;
  value: string;
}

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  cookieInfo: CookieInfo | null;
  setAuth: (cookieInfo: CookieInfo) => void;
  updateToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      cookieInfo: null,
      setAuth: (cookieInfo: CookieInfo) =>
        set({
          isAuthenticated: true,
          token: cookieInfo.value,
          cookieInfo,
        }),
      updateToken: (token: string) =>
        set((state) => ({
          token,
          cookieInfo: state.cookieInfo
            ? { ...state.cookieInfo, value: token }
            : null,
        })),
      logout: () =>
        set({
          isAuthenticated: false,
          token: null,
          cookieInfo: null,
        }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
