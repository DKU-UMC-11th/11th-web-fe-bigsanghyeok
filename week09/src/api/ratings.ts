import { getApiClient } from "./api-client";
import { getAuthApi, readResult, type ApiResponse } from "./auth-api";

export interface Rating {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface RatingInput {
  score: number;
  comment?: string;
}

export async function getRatings(memberId: number, signal?: AbortSignal) {
  return getApiClient()
    .get("members/" + memberId + "/ratings", { signal })
    .json<Rating[]>();
}

export async function createRating(movieId: number, input: RatingInput) {
  return readResult(
    getAuthApi()
      .post("ratings", { json: { movieId, ...input } })
      .json<ApiResponse<Rating>>(),
  );
}

export async function updateRating(ratingId: number, input: RatingInput) {
  return readResult(
    getAuthApi()
      .patch("ratings/" + ratingId, { json: input })
      .json<ApiResponse<Rating>>(),
  );
}

export async function deleteRating(ratingId: number) {
  return readResult(
    getAuthApi()
      .delete("ratings/" + ratingId)
      .json<ApiResponse<null>>(),
  );
}
