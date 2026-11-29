"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isHTTPError } from "ky";
import { useState, type SubmitEvent } from "react";
import { updateMe } from "../../api/members/me";
import { AuthField, primaryButton } from "../../components/auth/auth-field";
import { ProfileAvatar } from "../../components/profile/profile-avatar";
import { meKey, useMe } from "../../hooks/use-me";
import { useAuthStore } from "../../stores/auth-store";
import { isValidNickname } from "../../utils/auth-validation";

export function EditProfilePage() {
  const { data: profile } = useMe();
  const session = useAuthStore((state) => state.session);
  const client = useQueryClient();
  const router = useRouter();
  const [draft, setDraft] = useState<string | null>(null);
  const nickname = draft ?? profile?.nickname ?? "";
  const mutation = useMutation({
    mutationFn: updateMe,
    onSuccess: async (updated) => {
      const key = meKey(session);
      await client.cancelQueries({ queryKey: key });
      if (useAuthStore.getState().session !== session) return;
      client.setQueryData(key, updated);
      router.push("/my");
    },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidNickname(nickname) || mutation.isPending) return;
    mutation.mutate(nickname.trim());
  }

  return (
    <main className="mx-auto w-[calc(100%-40px)] max-w-[1280px] flex-1 py-6 min-[801px]:w-[calc(100%-64px)] min-[1101px]:w-[calc(100%-160px)]">
      <form onSubmit={submit}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[28px] font-extrabold tracking-[-1px]">
            내 정보 수정
          </h1>
          <div className="flex items-center gap-4">
            <Link href="/my" className="text-sm text-muted">
              취소
            </Link>
            <button
              type="submit"
              className={primaryButton}
              disabled={!isValidNickname(nickname) || mutation.isPending}
            >
              {mutation.isPending ? "저장 중" : "변경사항 저장"}
            </button>
          </div>
        </div>
        <div className="mt-9 grid items-start gap-8 md:grid-cols-2">
          <div className="flex justify-center">
            <ProfileAvatar />
          </div>
          <div className="grid gap-5">
            <AuthField
              id="edit-nickname"
              label="닉네임"
              value={nickname}
              disabled={mutation.isPending}
              onChange={(e) => {
                setDraft(e.target.value);
                mutation.reset();
              }}
              error={
                isValidNickname(nickname)
                  ? undefined
                  : "닉네임은 2~12자로 입력해 주세요."
              }
            />
            <AuthField
              id="edit-email"
              label="이메일"
              value={profile?.email ?? ""}
              readOnly
            />
            {mutation.isError && (
              <p role="alert" className="text-sm text-red-600">
                {isHTTPError(mutation.error) &&
                mutation.error.response.status === 409
                  ? "이미 사용 중인 닉네임이에요."
                  : "내 정보를 저장하지 못했어요. 다시 시도해 주세요."}
              </p>
            )}
          </div>
        </div>
      </form>
    </main>
  );
}
