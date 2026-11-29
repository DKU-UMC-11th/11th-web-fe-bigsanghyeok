import type { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join("/");
  if (!/^(movie\/(popular|[1-9]\d*)|search\/movie)$/.test(path)) {
    return Response.json(
      { message: "지원하지 않는 영화 조회예요." },
      { status: 404 },
    );
  }

  const baseUrl = process.env.TMDB_API_BASE_URL?.trim();
  const token = process.env.TMDB_ACCESS_TOKEN?.trim();
  if (!baseUrl || !token) {
    return Response.json(
      { message: "TMDB 환경 변수를 확인해 주세요." },
      { status: 503 },
    );
  }

  try {
    const upstream = new URL(baseUrl.replace(/\/$/, "") + "/" + path);
    if (upstream.protocol !== "https:") {
      return Response.json(
        { message: "TMDB API는 HTTPS를 사용해요." },
        { status: 503 },
      );
    }
    const input = request.nextUrl.searchParams;
    upstream.searchParams.set("language", "ko-KR");
    const page = input.get("page");
    if (page && (path === "movie/popular" || path === "search/movie")) {
      upstream.searchParams.set("page", page);
    }
    if (path === "search/movie") {
      upstream.searchParams.set("query", input.get("query") ?? "");
      upstream.searchParams.set("include_adult", "false");
    }
    const response = await fetch(upstream, {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(9000)]),
    });
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch {
    return Response.json(
      { message: "영화 API에 연결하지 못했어요." },
      { status: 502 },
    );
  }
}
