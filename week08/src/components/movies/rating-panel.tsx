import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState, type SubmitEvent } from "react";
import {
  createRating,
  deleteRating,
  getRatings,
  updateRating,
  type Rating,
  type RatingInput,
} from "../../api/ratings";
import { useMe } from "../../hooks/use-me";
import { useAuthStore } from "../../stores/auth-store";
import { getMemberId } from "../../utils/member-id";
import { cn } from "../../utils/cn";

const panelClass =
  "min-w-0 border-t border-border pt-6 sm:col-span-2 lg:col-span-1 lg:min-h-[294px] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-[30px]";

export function RatingPanel({ movieId }: { movieId: number }) {
  const token = useAuthStore((state) => state.accessToken);
  const session = useAuthStore((state) => state.session);
  const me = useMe();
  const memberId = token ? getMemberId(token) : null;
  const queryKey = ["member-session", session, "ratings", memberId] as const;
  const query = useQuery({
    queryKey,
    queryFn:
      memberId === null
        ? skipToken
        : ({ signal }) => getRatings(memberId, signal),
    enabled: me.isSuccess && memberId !== null,
    retry: false,
  });
  if (!token)
    return (
      <div className={panelClass}>
        <h2 className="text-xl font-bold">내 평점</h2>
        <Link to="/login" className="mt-2 inline-block text-sm text-primary">
          로그인하고 평점을 남겨 보세요.
        </Link>
      </div>
    );
  if (me.isError || memberId === null || query.isError)
    return (
      <div className={panelClass}>
        <p role="alert">평점을 불러오지 못했어요.</p>
        {(me.isError || query.isError) && (
          <button
            type="button"
            onClick={() => void (me.isError ? me.refetch() : query.refetch())}
            className="mt-2 text-sm text-primary"
          >
            다시 시도
          </button>
        )}
      </div>
    );
  if (query.isPending)
    return (
      <div className={panelClass}>
        <p role="status">평점을 불러오는 중이에요.</p>
      </div>
    );
  return (
    <RatingForm
      key={session + ":" + movieId}
      movieId={movieId}
      saved={query.data.find((item) => item.movieId === movieId)}
      queryKey={queryKey}
      session={session}
    />
  );
}

function RatingForm({
  movieId,
  saved,
  queryKey,
  session,
}: {
  movieId: number;
  saved?: Rating;
  queryKey: readonly unknown[];
  session: number;
}) {
  const [draft, setDraft] = useState<RatingInput | null>(null);
  const score = draft?.score ?? saved?.score ?? 0;
  const comment = draft?.comment ?? saved?.comment ?? "";
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (input: RatingInput | null) => {
      if (input === null && saved) {
        await deleteRating(saved.ratingId);
        return null;
      }
      if (input === null) throw new Error("삭제할 평점이 없어요.");
      return saved
        ? updateRating(saved.ratingId, input)
        : createRating(movieId, input);
    },
    onSuccess: async (updated) => {
      await client.cancelQueries({ queryKey, exact: true });
      if (useAuthStore.getState().session !== session) return;
      client.setQueryData<Rating[]>(queryKey, (current) => {
        const others = (current ?? []).filter(
          (rating) => rating.movieId !== movieId,
        );
        return updated ? [updated, ...others] : others;
      });
      setDraft(null);
    },
    onError: () => {
      if (useAuthStore.getState().session === session)
        void client.invalidateQueries({ queryKey, exact: true });
    },
  });
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (score < 1 || score > 5 || mutation.isPending) return;
    mutation.mutate({ score, comment: comment.trim() || undefined });
  }

  return (
    <form onSubmit={submit} className={panelClass}>
      <fieldset disabled={mutation.isPending}>
        <legend className="text-xl font-bold">내 평점</legend>
        <p id="review-help" className="mt-1 text-xs text-subtle">
          별점은 필수, 후기는 선택이에요.
        </p>
        <div
          role="group"
          aria-label="별점 선택"
          aria-describedby="review-help"
          className="mt-2 flex flex-wrap gap-1"
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              aria-label={value + "점"}
              aria-pressed={score === value}
              onClick={() => {
                setDraft({ score: value, comment });
                mutation.reset();
              }}
              className={cn(
                "grid size-[38px] place-items-center rounded-lg border bg-white",
                value <= score
                  ? "border-primary/40 text-primary"
                  : "border-border text-muted",
              )}
            >
              <span aria-hidden="true" className="text-xl">
                ★
              </span>
            </button>
          ))}
        </div>
        <label htmlFor="review-comment" className="sr-only">
          후기
        </label>
        <textarea
          id="review-comment"
          value={comment}
          maxLength={500}
          placeholder="영화를 보고 느낀 점을 남겨보세요."
          onChange={(event) => {
            setDraft({ score, comment: event.target.value });
            mutation.reset();
          }}
          className="mt-2 block min-h-[102px] w-full resize-none rounded-lg border border-border bg-white px-3 py-4 text-[13px] leading-6 placeholder:text-subtle"
        />
        <button
          type="submit"
          disabled={score === 0}
          className="mt-2 h-10 w-full rounded-[7px] bg-ink text-sm font-bold text-white disabled:opacity-50"
        >
          {mutation.isPending ? "처리 중" : saved ? "평점 수정" : "평점 저장"}
        </button>
        {saved && (
          <button
            type="button"
            className="mt-2 text-sm text-red-600"
            onClick={() => mutation.mutate(null)}
          >
            평점 삭제
          </button>
        )}
      </fieldset>
      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          평점을 처리하지 못했어요. 다시 시도해 주세요.
        </p>
      )}
      {mutation.isSuccess && (
        <p role="status" className="mt-3 text-sm text-primary">
          {mutation.data ? "평점을 저장했어요." : "평점을 삭제했어요."}
        </p>
      )}
    </form>
  );
}
