import Header from "./components/Header";
import { Footer } from "./components/ui";
import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "커사맨 AI 아카데미 | 실무 중심 AI 교육",
  description:
    "부산에서 배우는 생성형 AI, 홈페이지 제작, 영상 제작 및 기업 AX 교육",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Header />
        <main id="home">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
