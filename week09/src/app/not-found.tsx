import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-[calc(100%-40px)] max-w-[1280px] flex-1 py-12 min-[801px]:w-[calc(100%-64px)] min-[1101px]:w-[calc(100%-160px)]">
      <p>페이지를 찾을 수 없어요.</p>
      <Link
        href="/"
        className="mt-4 inline-block font-bold text-primary hover:underline"
      >
        영화 목록
      </Link>
    </main>
  );
}
