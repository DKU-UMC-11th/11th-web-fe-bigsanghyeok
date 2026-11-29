import { getAuthApi, readResult, type ApiResponse } from "./auth-api";

export interface Favorite {
  favoriteId: number;
  movieId: number;
  createdAt: string;
}

export async function getFavorites(signal?: AbortSignal) {
  return readResult(
    getAuthApi().get("favorites", { signal }).json<ApiResponse<Favorite[]>>(),
  );
}

export async function getFavoriteStatus(movieId: number, signal?: AbortSignal) {
  const result = await readResult(
    getAuthApi()
      .get("favorites/" + movieId, { signal })
      .json<ApiResponse<{ isFavorite: boolean }>>(),
  );
  return result.isFavorite;
}

export async function addFavorite(movieId: number) {
  return readResult(
    getAuthApi()
      .post("favorites", { json: { movieId } })
      .json<ApiResponse<Favorite>>(),
  );
}

export async function removeFavorite(movieId: number) {
  return readResult(
    getAuthApi()
      .delete("favorites/" + movieId)
      .json<ApiResponse<null>>(),
  );
}
