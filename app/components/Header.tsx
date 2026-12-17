"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "./ui";
const links = [
  ["/about", "아카데미 소개"],
  ["/facilities", "시설 안내"],
  ["/instructors", "강사 소개"],
  ["/#courses", "교육과정"],
  ["/#business", "기업교육"],
  ["/#contact", "상담문의"],
];
export default function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const close = () => setOpen(false);
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          close();
          toggle.current?.focus();
        }
      }}
    >
      <Link className="logo" href="/" onClick={close}>
        <span className="mark" aria-hidden="true">
          C<span>✳</span>
        </span>
        <span>
          CURSAMAN <small>AI ACADEMY</small>
        </span>
      </Link>
      <button
        ref={toggle}
        className="mobile"
        aria-controls="navigation"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "닫기 ×" : "메뉴 ☰"}
      </button>
      <nav id="navigation" className={open ? "open" : ""}>
        {links.map(([url, title]) => (
          <Link
            key={url}
            href={url}
            aria-current={path === url ? "page" : undefined}
            onClick={close}
          >
            {title}
          </Link>
        ))}
      </nav>
      <Button variant="small" href="/#contact" onClick={close}>
        교육 상담 ↗
      </Button>
    </header>
  );
}
