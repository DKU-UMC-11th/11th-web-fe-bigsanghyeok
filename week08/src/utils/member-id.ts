// 조회 경로에 필요한 ID만 읽는다. 토큰 인증과 쓰기 권한은 서버에서 검증한다.
export function getMemberId(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    const { sub } = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );
    if (
      typeof sub !== "number" &&
      (typeof sub !== "string" || !/^[1-9][0-9]*$/.test(sub))
    )
      return null;
    const id = Number(sub);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}
