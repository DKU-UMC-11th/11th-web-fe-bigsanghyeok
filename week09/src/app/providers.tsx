"use client";

import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createQueryClient } from "../config/query-client";
import { useAuthStore } from "../stores/auth-store";

const AuthReadyContext = createContext(false);

export function useAuthReady() {
  return useContext(AuthReadyContext);
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    onlineManager.setOnline(window.navigator.onLine);
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (state.session !== previous.session) {
        queryClient.removeQueries({
          queryKey: ["member-session", previous.session],
        });
      }
    });
    let active = true;
    async function restoreSession() {
      try {
        await useAuthStore.persist.rehydrate();
      } finally {
        if (active) setAuthReady(true);
      }
    }
    void restoreSession();
    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthReadyContext.Provider value={authReady}>
        {children}
      </AuthReadyContext.Provider>
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}
