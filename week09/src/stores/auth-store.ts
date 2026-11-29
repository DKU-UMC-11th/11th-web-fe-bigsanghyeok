import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthState {
  accessToken: string | null;
  session: number;
  setAccessToken: (accessToken: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      session: 0,
      setAccessToken: (accessToken) =>
        set((state) =>
          state.accessToken === accessToken
            ? state
            : { accessToken, session: state.session + 1 },
        ),
    }),
    {
      name: "umcine-auth-store",
      skipHydration: true,
      storage: createJSONStorage(() => ({
        getItem: (name) => window.localStorage.getItem(name),
        setItem: (name, value) => window.localStorage.setItem(name, value),
        removeItem: (name) => window.localStorage.removeItem(name),
      })),
      partialize: (state) => ({ accessToken: state.accessToken }),
    },
  ),
);
