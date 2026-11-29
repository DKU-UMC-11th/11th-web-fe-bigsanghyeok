import { getAuthApi, readResult, type ApiResponse } from "../auth-api";

export interface MemberInfo {
  email: string;
  nickname: string;
  createdAt: string;
}

export async function getMe(signal?: AbortSignal) {
  return readResult(
    getAuthApi().get("members/me", { signal }).json<ApiResponse<MemberInfo>>(),
  );
}

export async function updateMe(nickname: string) {
  return readResult(
    getAuthApi()
      .patch("members/me", { json: { nickname } })
      .json<ApiResponse<MemberInfo>>(),
  );
}
