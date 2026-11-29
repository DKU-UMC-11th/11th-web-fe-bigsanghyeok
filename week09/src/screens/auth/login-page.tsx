"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthReady } from "../../app/providers";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "../../api/auth/login";
import { meKey } from "../../hooks/use-me";
import { useAuthStore } from "../../stores/auth-store";
import { useEffect, useState, type SubmitEvent } from "react";
import { AuthField, primaryButton } from "../../components/auth/auth-field";
import { isValidEmail } from "../../utils/auth-validation";
export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const ready = useAuthReady();
  const accessToken = useAuthStore((state) => state.accessToken);
  useEffect(() => {
    if (ready && accessToken) router.replace("/");
  }, [ready, accessToken, router]);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: ({ accessToken }) => {
      useAuthStore.getState().setAccessToken(accessToken);
      void queryClient.invalidateQueries({
        queryKey: meKey(useAuthStore.getState().session),
      });
    },
  });
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email) || !password || mutation.isPending) return;
    mutation.mutate({ email: email.trim(), password });
  }
  if (!ready || accessToken) {
    return (
      <main className="mx-auto flex-1 py-12">
        <p role="status">로그인 화면을 준비하는 중이에요.</p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-12">
      <div className="w-full max-w-[430px]">
        <h1 className="mb-6 text-[30px] font-extrabold tracking-[-1px]">
          로그인
        </h1>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <AuthField
            id="login-email"
            label="이메일"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            icon="/icons/mail.svg"
            disabled={mutation.isPending}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              mutation.reset();
            }}
            error={
              email.length > 0 && !isValidEmail(email)
                ? "올바른 이메일 형식을 입력해 주세요."
                : undefined
            }
          />
          <AuthField
            id="login-password"
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호"
            icon="/icons/lock.svg"
            disabled={mutation.isPending}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              mutation.reset();
            }}
          />
          <button
            type="submit"
            className={primaryButton}
            disabled={!isValidEmail(email) || !password || mutation.isPending}
          >
            {mutation.isPending ? "로그인 중" : "로그인"}
          </button>
          {mutation.isError && (
            <p role="alert" className="text-center text-xs text-red-600">
              로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요.
            </p>
          )}
        </form>
        <p className="mt-5 text-center text-xs text-muted">
          처음이신가요?{" "}
          <Link
            href="/signup"
            className="font-bold text-primary hover:underline"
          >
            회원가입
          </Link>
        </p>
      </div>
    </main>
  );
}
