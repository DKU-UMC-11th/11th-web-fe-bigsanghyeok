import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "../components/layout/header";
import Footer from "../components/layout/footer";
import { FooterVisibility } from "../components/layout/footer-visibility";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "UMCine | 영화 목록", template: "%s | UMCine" },
  description: "영화를 둘러보고 즐겨찾기와 평점을 관리하는 UMCine",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <div className="flex min-h-svh flex-col">
            <Header />
            {children}
            <FooterVisibility>
              <Footer />
            </FooterVisibility>
          </div>
        </Providers>
      </body>
    </html>
  );
}
