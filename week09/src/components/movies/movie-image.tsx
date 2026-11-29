"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "../../utils/cn";
interface MovieImageProps {
  src: string | null;
  alt: string;
  className?: string;
  backdrop?: boolean;
}
export function MovieImage({
  src,
  alt,
  className,
  backdrop = false,
}: MovieImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src)
    return (
      <div
        role="img"
        aria-label={alt || "배경 이미지 없음"}
        className={cn(
          "grid place-items-center bg-gray-200 text-sm text-gray-600",
          className,
        )}
      >
        이미지 없음
      </div>
    );
  return (
    <Image
      loading={backdrop ? "eager" : "lazy"}
      width={backdrop ? 1280 : 500}
      height={backdrop ? 720 : 750}
      sizes={
        backdrop
          ? "100vw"
          : "(max-width: 640px) 50vw, (max-width: 900px) 33vw, 20vw"
      }
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
