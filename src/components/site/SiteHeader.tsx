"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { Locale } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";

const NAV = [
  ["/", "home"],
  ["/ships", "ships"],
  ["/services", "services"],
  ["/products", "products"],
  ["/projects", "projects"],
  ["/news", "news"],
  ["/about", "about"],
  ["/contact", "contact"],
] as const;

export function SiteHeader({
  locale,
  dict,
  memberName,
}: {
  locale: Locale;
  dict: Dictionary;
  memberName?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest(".site-header")) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  async function changeLang(next: string) {
    await api("/api/public/lang", { method: "POST", body: JSON.stringify({ locale: next }) });
    router.refresh();
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand-block" href="/">
          <div className="brand">OCEAN MARINE</div>
          <div className="subbrand">{dict.brandSub}</div>
        </Link>
        <nav className={`front-nav ${open ? "mobile-open" : ""}`} aria-label="Website">
          {NAV.map(([href, key]) => (
            <Link
              key={href}
              href={href}
              className={`nav ${pathname === href || (href !== "/" && pathname.startsWith(href)) ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              {dict.nav[key]}
            </Link>
          ))}
        </nav>
        <div className="top-actions">
          <select aria-label="Language" value={locale} onChange={(e) => changeLang(e.target.value)}>
            <option value="EN">English</option>
            <option value="CN">简体中文</option>
            <option value="TL">Filipino</option>
          </select>
          {memberName ? (
            <>
              <Link className="btn btn-login" href="/member">
                {dict.nav.member}
              </Link>
              <button className="secondary" onClick={logout}>
                {dict.nav.logout}
              </button>
            </>
          ) : (
            <Link className={`btn btn-login ${pathname === "/login" ? "active-login" : ""}`} href="/login">
              {dict.nav.login}
            </Link>
          )}
          <button className="hamburger" aria-label="打开菜单" onClick={() => setOpen((v) => !v)}>
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
