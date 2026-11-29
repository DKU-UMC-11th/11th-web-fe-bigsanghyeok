"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuthReady } from "../../app/providers";
import { useMe } from "../../hooks/use-me";
import { useAuthStore } from "../../stores/auth-store";

export function AccountGate({ children }: { children: ReactNode }) {
  const ready = useAuthReady();
  const token = useAuthStore((state) => state.accessToken);
  const router = useRouter();
  const me = useMe();

  useEffect(() => {
    if (ready && !token) router.replace("/login");
  }, [ready, router, token]);

  if (!ready || !token || me.isPending) {
    return (
      <main className="mx-auto flex-1 py-12">
        <p role="status">내 정보를 불러오는 중이에요.</p>
      </main>
    );
  }
  if (me.isError) {
    return (
      <main className="mx-auto flex-1 py-12">
        <p role="alert">내 정보를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={() => void me.refetch()}
          className="mt-3 text-primary"
        >
          다시 시도
        </button>
      </main>
    );
  }
  return children;
}
