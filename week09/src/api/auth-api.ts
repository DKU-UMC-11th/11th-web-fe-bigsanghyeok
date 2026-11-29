import { getApiClient } from "./api-client";
import { useAuthStore } from "../stores/auth-store";

export function getAuthApi() {
  const { accessToken, session } = useAuthStore.getState();
  if (!accessToken) throw new Error("로그인이 필요해요.");

  return getApiClient().extend({
    headers: { Authorization: "Bearer " + accessToken },
    hooks: {
      afterResponse: [
        ({ response }) => {
          const auth = useAuthStore.getState();
          if (response.status === 401 && auth.session === session) {
            auth.setAccessToken(null);
          }
        },
      ],
    },
  });
}

export type ApiResponse<T> = { isSuccess: boolean; message: string; result: T };

export async function readResult<T>(response: Promise<ApiResponse<T>>) {
  const data = await response;
  if (!data.isSuccess) throw new Error(data.message);
  return data.result;
}
