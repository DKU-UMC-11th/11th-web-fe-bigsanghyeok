export function getApiBaseUrl() {
  const value = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!value) throw new Error("회원 서버 주소를 확인해 주세요.");
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol))
    throw new Error("올바른 회원 서버 주소가 필요해요.");
  return url.href.replace(/\/$/, "") + "/";
}
