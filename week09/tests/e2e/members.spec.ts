import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";

const base = "https://workbook.devnoco.com/v8";
const token =
  "test." +
  Buffer.from(JSON.stringify({ sub: "12" })).toString("base64url") +
  ".mock";
const profile = {
  email: "member@example.com",
  nickname: "영화회원",
  createdAt: "2026-09-06T12:14:03Z",
};
const movie = {
  id: 550,
  title: "스파이더맨: 브랜뉴 데이",
  original_title: "Spider-Man: Brand New Day",
  overview: "피터 파커가 새로운 위협에 맞서 뉴욕을 지킨다.",
  poster_path: "/spider-man-brand-new-day.jpg",
  backdrop_path: "/spider-man-brand-new-day-backdrop.jpg",
  release_date: "2026-07-29",
  vote_average: 8.4,
  vote_count: 100,
  genre_ids: [28],
};
const detail = {
  ...movie,
  genres: [{ id: 28, name: "액션" }],
  runtime: 145,
  tagline: "스파이더맨의 새로운 날을 확인하라!",
};

async function mockApi(page: Page) {
  const calls: string[] = [];
  const state = { expired: false, failFavorite: false };
  let nickname = profile.nickname;
  let favorite = false;
  let rating: { score: number; comment: string | null } | null = null;
  const record = () => ({
    ratingId: 41,
    movieId: movie.id,
    ...rating,
    createdAt: profile.createdAt,
    updatedAt: profile.createdAt,
  });
  const favoriteRecord = {
    favoriteId: 20,
    movieId: movie.id,
    createdAt: profile.createdAt,
  };

  await page.route("**/api/tmdb/**", (route) =>
    route.fulfill({
      json:
        new URL(route.request().url()).pathname === "/api/tmdb/movie/550"
          ? detail
          : { page: 1, results: [movie], total_pages: 1, total_results: 1 },
    }),
  );
  await page.route("**/_next/image?**", (route) => {
    const imageUrl = new URL(route.request().url()).searchParams.get("url");
    const image = imageUrl?.endsWith(movie.backdrop_path)
      ? movie.backdrop_path
      : movie.poster_path;
    return route.fulfill({
      path: resolve("../week03/umcine/public/images/movies", "." + image),
    });
  });
  await page.route(base + "/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.slice("/v8".length);
    const method = request.method();
    const action = method + " " + path;
    calls.push(action);
    const ok = (result: unknown, status = 200) =>
      route.fulfill({
        status,
        json: { isSuccess: true, message: "성공", result },
      });

    if (action === "POST /auth/login") {
      const { email, password } = request.postDataJSON();
      expect(email).toBe(profile.email);
      if (password !== "Test!234")
        return route.fulfill({ status: 401, json: { message: "로그인 실패" } });
      return ok({ nickname, accessToken: token });
    }
    if (action === "GET /members/12/ratings") {
      return route.fulfill({ json: rating ? [record()] : [] });
    }

    expect(request.headers().authorization).toBe("Bearer " + token);
    if (state.expired)
      return route.fulfill({ status: 401, json: { message: "인증 만료" } });
    switch (action) {
      case "GET /members/me":
        return ok({ ...profile, nickname });
      case "PATCH /members/me":
        expect(request.postDataJSON()).toEqual({ nickname: "무비팬" });
        nickname = "무비팬";
        return ok({ ...profile, nickname });
      case "GET /favorites":
        return ok(favorite ? [favoriteRecord] : []);
      case "GET /favorites/550":
        return ok({ isFavorite: favorite });
      case "POST /favorites":
        expect(request.postDataJSON()).toEqual({ movieId: movie.id });
        if (state.failFavorite)
          return route.fulfill({ status: 500, json: { message: "저장 실패" } });
        favorite = true;
        return ok(favoriteRecord, 201);
      case "DELETE /favorites/550":
        favorite = false;
        return ok(null);
      case "POST /ratings":
        expect(request.postDataJSON()).toEqual({
          movieId: movie.id,
          score: 4,
          comment: "다시 보고 싶은 영화",
        });
        rating = { score: 4, comment: "다시 보고 싶은 영화" };
        return ok(record(), 201);
      case "PATCH /ratings/41":
        expect(request.postDataJSON()).toEqual({ score: 5 });
        rating = { score: 5, comment: null };
        return ok(record());
      case "DELETE /ratings/41":
        rating = null;
        return ok(null);
      default:
        throw new Error("예상하지 못한 API 요청: " + action);
    }
  });
  return { calls, state };
}

async function signIn(page: Page) {
  await page.getByLabel("이메일").fill(profile.email);
  await page.getByLabel("비밀번호").fill("Test!234");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "마이페이지" })).toBeVisible();
}

test("보호된 페이지 접근과 로그인·회원 정보 수정·세션 만료를 확인한다", async ({
  page,
}) => {
  const { calls, state } = await mockApi(page);
  await page.goto("/my");
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/my/edit");
  await expect(page).toHaveURL(/\/login$/);
  expect(calls).toEqual([]);

  await page.getByLabel("이메일").fill(profile.email);
  await page.getByLabel("비밀번호").fill("wrong-password");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    /로그인에 실패했어요/,
  );
  await signIn(page);
  await page.goto("/login");
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "마이페이지" }).click();
  await expect(page.getByText(profile.nickname)).toBeVisible();
  await expect(page.getByText(profile.email)).toBeVisible();

  await page.getByRole("link", { name: "정보 수정" }).click();
  await expect(page).toHaveURL(/\/my\/edit$/);
  await expect(page.getByLabel("이메일")).toHaveAttribute("readonly", "");
  await page.getByLabel("닉네임").fill("무비팬");
  await page.getByRole("button", { name: "변경사항 저장" }).click();
  await expect(page).toHaveURL(/\/my$/);
  await expect(page.getByText("무비팬")).toBeVisible();
  await page.reload();
  await expect(page.getByText("무비팬")).toBeVisible();
  expect(calls).toContain("PATCH /members/me");

  state.expired = true;
  await page.reload();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/my");
  await expect(page).toHaveURL(/\/login$/);
});

test("즐겨찾기 실패·추가·삭제와 평점 등록·수정·삭제를 확인한다", async ({
  page,
}) => {
  const { calls, state } = await mockApi(page);
  const captureDirectory = process.env.UMC_SCREENSHOT_DIR;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/movies/550");
  await expect(page.getByText("로그인하고 평점을 남겨 보세요.")).toBeVisible();
  await page.getByRole("button", { name: /북마크 추가/ }).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page);

  await page.goto("/movies/550");
  const add = page.getByRole("button", { name: /북마크 추가/ });
  const remove = page.getByRole("button", { name: /북마크 해제/ });
  state.failFavorite = true;
  await add.click();
  await expect(page.getByText("즐겨찾기를 처리하지 못했어요.")).toBeVisible();
  await expect(add).toHaveAttribute("aria-pressed", "false");
  state.failFavorite = false;
  await add.click();
  await expect(remove).toHaveAttribute("aria-pressed", "true");

  await expect(page.getByRole("button", { name: "평점 저장" })).toBeDisabled();
  await page.getByRole("button", { name: "4점" }).click();
  await page.getByRole("textbox", { name: "후기" }).fill("다시 보고 싶은 영화");
  await page.getByRole("button", { name: "평점 저장" }).click();
  await expect(page.getByText("평점을 저장했어요.")).toBeVisible();
  if (captureDirectory) {
    await page.screenshot({
      path: resolve(captureDirectory, "02-movie-detail.png"),
      animations: "disabled",
    });
  }
  await page.reload();
  await expect(page.getByRole("textbox", { name: "후기" })).toHaveValue(
    "다시 보고 싶은 영화",
  );
  await expect(page.getByRole("button", { name: "4점" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "5점" }).click();
  await page.getByRole("textbox", { name: "후기" }).clear();
  await page.getByRole("button", { name: "평점 수정" }).click();
  await expect(page.getByText("평점을 저장했어요.")).toBeVisible();
  await page.getByRole("button", { name: "평점 삭제" }).click();
  await expect(page.getByText("평점을 삭제했어요.")).toBeVisible();
  await expect(page.getByRole("button", { name: "평점 저장" })).toBeDisabled();

  await page.getByRole("link", { name: "마이페이지" }).click();
  await expect(page).toHaveURL(/[/]my$/);
  await expect(
    page.getByRole("heading", { name: "내 정보", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: movie.title })).toBeVisible();
  const footer = page.getByRole("contentinfo");
  await expect(footer).toBeVisible();
  expect(
    await footer.evaluate((element) => element.getBoundingClientRect().bottom),
  ).toBeGreaterThanOrEqual(await page.evaluate(() => window.innerHeight - 1));
  if (captureDirectory) {
    const poster = page.getByRole("img", { name: movie.title + " 포스터" });
    await expect
      .poll(() =>
        poster.evaluate((element: HTMLImageElement) => element.naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.screenshot({
      path: resolve(captureDirectory, "01-my-page.png"),
      animations: "disabled",
    });
  }
  await remove.click();
  await expect(page.getByText("아직 즐겨찾기한 영화가 없어요.")).toBeVisible();
  await page.goto("/movies/550");
  await expect(add).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "평점 삭제" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "평점 저장" })).toBeDisabled();

  expect(calls).toEqual(
    expect.arrayContaining([
      "GET /favorites",
      "GET /favorites/550",
      "POST /favorites",
      "DELETE /favorites/550",
      "GET /members/12/ratings",
      "POST /ratings",
      "PATCH /ratings/41",
      "DELETE /ratings/41",
    ]),
  );
  expect(errors).toEqual([]);
});
