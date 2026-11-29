import { useQuery } from "@tanstack/react-query";
import { getMe } from "../api/members/me";
import { useAuthStore } from "../stores/auth-store";

export const meKey = (session: number) =>
  ["member-session", session, "me"] as const;

export function useMe() {
  const token = useAuthStore((state) => state.accessToken);
  const session = useAuthStore((state) => state.session);
  return useQuery({
    queryKey: meKey(session),
    queryFn: ({ signal }) => getMe(signal),
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
