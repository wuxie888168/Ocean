"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";

export function QuickBar({ dict }: { dict: Dictionary }) {
  return (
    <div className="quickbar">
      <Link href="/contact">{dict.customerService}</Link>
      <Link href="/sell">{dict.sell}</Link>
      <Link href="/buy">{dict.buy}</Link>
      <Link href="/services">{dict.nav.services}</Link>
      <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        {dict.top}
      </button>
    </div>
  );
}
