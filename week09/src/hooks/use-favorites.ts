import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addFavorite,
  getFavorites,
  getFavoriteStatus,
  removeFavorite,
  type Favorite,
} from "../api/favorites";
import { useAuthStore } from "../stores/auth-store";

const listKey = (session: number) =>
  ["member-session", session, "favorites"] as const;
const statusKey = (session: number, movieId: number) =>
  [...listKey(session), movieId] as const;
export const favoriteMutationKey = (session: number, movieId: number) =>
  [...statusKey(session, movieId), "toggle"] as const;

export function useFavorites(enabled = true) {
  const token = useAuthStore((state) => state.accessToken);
  const session = useAuthStore((state) => state.session);
  return useQuery({
    queryKey: listKey(session),
    queryFn: ({ signal }) => getFavorites(signal),
    enabled: enabled && Boolean(token),
    retry: false,
  });
}

export function useFavoriteStatus(movieId: number, enabled: boolean) {
  const token = useAuthStore((state) => state.accessToken);
  const session = useAuthStore((state) => state.session);
  return useQuery({
    queryKey: statusKey(session, movieId),
    queryFn: ({ signal }) => getFavoriteStatus(movieId, signal),
    enabled: enabled && Boolean(token),
    retry: false,
  });
}

export function useFavoriteMutation(movieId: number) {
  const session = useAuthStore((state) => state.session);
  const client = useQueryClient();
  const list = listKey(session);
  const status = statusKey(session, movieId);
  return useMutation({
    mutationKey: favoriteMutationKey(session, movieId),
    mutationFn: async (isFavorite: boolean) => {
      if (isFavorite) {
        await removeFavorite(movieId);
        return null;
      }
      return addFavorite(movieId);
    },
    onSuccess: async (favorite) => {
      await Promise.all([
        client.cancelQueries({ queryKey: list, exact: true }),
        client.cancelQueries({ queryKey: status, exact: true }),
      ]);
      if (useAuthStore.getState().session !== session) return;
      client.setQueryData(status, favorite !== null);
      client.setQueryData<Favorite[]>(list, (current) => {
        if (!current) return current;
        const others = current.filter((item) => item.movieId !== movieId);
        return favorite ? [favorite, ...others] : others;
      });
      if (!client.getQueryData(list)) {
        await client.invalidateQueries({ queryKey: list, exact: true });
      }
    },
    onError: () => {
      if (useAuthStore.getState().session === session) {
        void client.invalidateQueries({ queryKey: list });
      }
    },
  });
}
