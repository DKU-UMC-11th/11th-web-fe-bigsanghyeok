import {
  createFileRoute,
  Navigate,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { useMe } from "../../hooks/use-me";
import { useAuthStore } from "../../stores/auth-store";

export const Route = createFileRoute("/(authenticated)/_account")({
  beforeLoad: () => {
    if (!useAuthStore.getState().accessToken) throw redirect({ to: "/login" });
  },
  component: AccountLayout,
});

function AccountLayout() {
  const token = useAuthStore((state) => state.accessToken);
  const me = useMe();
  if (!token) return <Navigate to="/login" replace />;
  if (me.isPending)
    return (
      <main className="mx-auto py-12">
        <p role="status">내 정보를 불러오는 중이에요.</p>
      </main>
    );
  if (me.isError)
    return (
      <main className="mx-auto py-12">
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
  return <Outlet />;
}
