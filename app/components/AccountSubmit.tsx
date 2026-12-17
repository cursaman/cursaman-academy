"use client";
import { useFormStatus } from "react-dom";
export default function AccountSubmit({ text }: { text: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn" disabled={pending}>
      {pending ? "처리 중…" : text}
    </button>
  );
}
