import { expect, test } from "@playwright/test";

test("서버 응답에 App Router 문서와 공개·보호 페이지의 기본 화면이 있다", async ({
  request,
}) => {
  const home = await request.get("/");
  expect(home.ok()).toBeTruthy();
  expect(await home.text()).toContain("<title>UMCine | 영화 목록</title>");
  const detail = await request.get("/movies/550");
  expect(detail.ok()).toBeTruthy();
  expect(await detail.text()).toContain("<title>영화 상세 | UMCine</title>");
  const account = await request.get("/my/edit");
  expect(account.ok()).toBeTruthy();
  const html = await account.text();
  expect(html).toContain("내 정보를 불러오는 중이에요.");
  expect(html).not.toContain('id="edit-email"');
  const unknown = await request.get("/unknown");
  expect(unknown.status()).toBe(404);
  expect(await unknown.text()).toContain("페이지를 찾을 수 없어요.");
  expect((await request.get("/api/tmdb/unsupported")).status()).toBe(404);
});

test("회원가입과 중복 확인이 새 라우트에서도 동작한다", async ({ page }) => {
  const password = "Test!234";
  const email = "new@example.com";
  const nickname = "새영화회원";
  const messages: string[] = [];
  page.on("dialog", async (dialog) => {
    messages.push(dialog.message());
    await dialog.accept();
  });
  await page.route("https://workbook.devnoco.com/v8/members/**", (route) =>
    route.fulfill({ json: { available: true } }),
  );
  await page.route("https://workbook.devnoco.com/v8/members", (route) => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({
      email,
      nickname,
      password,
    });
    return route.fulfill({
      status: 201,
      json: {
        isSuccess: true,
        message: "회원가입 완료",
        result: { memberId: 12, email, nickname },
      },
    });
  });
  await page.goto("/login");
  await page.getByRole("link", { name: "회원가입" }).click();
  await expect(page).toHaveURL(/\/signup$/);
  await page.getByLabel("이메일", { exact: true }).fill(email);
  await page.getByLabel("닉네임", { exact: true }).fill(nickname);
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByLabel("비밀번호 확인", { exact: true }).fill(password);
  const signup = page.getByRole("button", { name: "가입하기" });
  await expect(signup).toBeDisabled();
  await page.getByRole("button", { name: "이메일 중복 확인" }).click();
  await page.getByRole("button", { name: "닉네임 중복 확인" }).click();
  await expect(signup).toBeEnabled();
  await signup.click();
  await expect
    .poll(() => messages)
    .toEqual([
      "사용할 수 있는 이메일이에요.",
      "사용할 수 있는 닉네임이에요.",
      "회원가입 완료",
    ]);
});
