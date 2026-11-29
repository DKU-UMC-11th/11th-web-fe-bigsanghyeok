import { useIsMutating } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "../../stores/auth-store";
import {
  favoriteMutationKey,
  useFavoriteMutation,
  useFavorites,
  useFavoriteStatus,
} from "../../hooks/use-favorites";
import { cn } from "../../utils/cn";

interface BookmarkButtonProps {
  movieId: number;
  title: string;
  variant?: "poster" | "detail";
}

export function BookmarkButton({
  movieId,
  title,
  variant = "poster",
}: BookmarkButtonProps) {
  const token = useAuthStore((state) => state.accessToken);
  const session = useAuthStore((state) => state.session);
  const navigate = useNavigate();
  const list = useFavorites(variant === "poster");
  const status = useFavoriteStatus(movieId, variant === "detail");
  const mutation = useFavoriteMutation(movieId);
  const pending =
    useIsMutating({
      mutationKey: favoriteMutationKey(session, movieId),
      exact: true,
    }) > 0;
  const ready = variant === "detail" ? status.isSuccess : list.isSuccess;
  const isBookmarked =
    Boolean(token) &&
    (variant === "detail"
      ? status.data === true
      : list.data?.some((item) => item.movieId === movieId) === true);
  const failed =
    Boolean(token) && (variant === "detail" ? status.isError : list.isError);
  return (
    <>
      <button
        type="button"
        aria-label={title + (isBookmarked ? " 북마크 해제" : " 북마크 추가")}
        aria-pressed={isBookmarked}
        disabled={Boolean(token) && ((!ready && !failed) || pending)}
        onClick={() => {
          if (!token) void navigate({ to: "/login" });
          else if (failed)
            void (variant === "detail" ? status.refetch() : list.refetch());
          else if (!pending) mutation.mutate(isBookmarked);
        }}
        className={cn(
          variant === "poster"
            ? "absolute top-[10px] right-[10px] grid size-[34px] place-items-center rounded-lg border p-0 text-white hover:shadow-[0_0_0_2px_#ffffff66] focus-visible:outline-white focus-visible:outline-offset-2"
            : "mt-3 inline-flex h-10 items-center gap-2 rounded-[7px] px-3 text-sm font-bold text-white",
          variant === "poster"
            ? isBookmarked
              ? "border-blue-600 bg-blue-600"
              : "border-gray-200 bg-[#181a1e]"
            : isBookmarked
              ? "bg-blue-700 hover:bg-blue-800"
              : "bg-primary hover:bg-blue-700",
        )}
      >
        <img
          src={
            isBookmarked ? "/icons/bookmark.svg" : "/icons/bookmark-outline.svg"
          }
          alt=""
          width="24"
          height="24"
          className="block invert"
        />
        {variant === "detail" && (failed ? "즐겨찾기 다시 조회" : "즐겨찾기")}
      </button>
      {(failed || mutation.isError) && (
        <span
          role="alert"
          className={cn(
            "text-xs text-red-600",
            variant === "poster"
              ? "absolute inset-x-0 bottom-0 bg-white p-1"
              : "mt-2 block",
          )}
        >
          즐겨찾기를 처리하지 못했어요.
        </span>
      )}
    </>
  );
}
