"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export function FooterTools() {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closeOutside(event: MouseEvent) {
      const details = menu.current;
      if (details?.open && !event.composedPath().includes(details)) {
        details.open = false;
      }
    }

    document.addEventListener("click", closeOutside, true);
    return () => document.removeEventListener("click", closeOutside, true);
  }, []);

  return (
    <details ref={menu} className="footer-tools">
      <summary aria-label="사이트 도구">···</summary>
      <Link
        href="/sessions/manage"
        onClick={() => {
          if (menu.current) menu.current.open = false;
        }}
      >
        기록 업로드·수정·삭제
      </Link>
    </details>
  );
}
