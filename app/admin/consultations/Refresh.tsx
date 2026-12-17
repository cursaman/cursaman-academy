"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
export default function Refresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 60000);
    return () => clearInterval(timer);
  }, [router]);
  return <p>최신순 · 1분마다 자동 갱신</p>;
}
