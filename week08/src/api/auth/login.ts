import { getApiClient } from "../api-client";
import { readResult, type ApiResponse } from "../auth-api";

export async function login(body: { email: string; password: string }) {
  const result = await readResult(
    getApiClient()
      .post("auth/login", { json: body })
      .json<ApiResponse<{ accessToken: string; nickname: string }>>(),
  );
  if (!result?.accessToken) throw new Error("로그인 응답에 토큰이 없어요.");
  return result;
}
