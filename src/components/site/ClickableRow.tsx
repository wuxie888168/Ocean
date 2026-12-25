"use client";

import { useRouter } from "next/navigation";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";

function isNestedControl(target: EventTarget | null) {
  return target instanceof HTMLElement && Boolean(target.closest("a,button,input,select,textarea,label"));
}

export function ClickableRow({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();

  function go() {
    router.push(href);
  }

  function onClick(event: MouseEvent<HTMLTableRowElement>) {
    if (isNestedControl(event.target)) return;
    go();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTableRowElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      go();
    }
  }

  return (
    <tr tabIndex={0} onClick={onClick} onKeyDown={onKeyDown}>
      {children}
    </tr>
  );
}
