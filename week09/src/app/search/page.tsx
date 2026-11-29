import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "../../screens/movies/search-page";

export const metadata: Metadata = { title: "영화 검색" };

export default function Search() {
  return (
    <Suspense
      fallback={
        <p role="status" className="mx-auto flex-1 py-12">
          검색 화면을 준비하는 중이에요.
        </p>
      }
    >
      <SearchPage />
    </Suspense>
  );
}
