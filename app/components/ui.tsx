import Link from "next/link";
import type { ReactNode } from "react";
export function Button({
  href,
  children,
  variant = "",
  onClick,
}: {
  href: string;
  children: ReactNode;
  variant?: "outline" | "small" | "";
  onClick?: () => void;
}) {
  return (
    <Link href={href} className={("btn " + variant).trim()} onClick={onClick}>
      {children}
    </Link>
  );
}
export function Card({ children }: { children: ReactNode }) {
  return <article className="card">{children}</article>;
}
export function Footer() {
  return (
    <footer>
      <b>CURSAMAN AI ACADEMY</b>
      <span>부산 · 개설 준비 중 · © 2026 Cursaman Works</span>
    </footer>
  );
}
