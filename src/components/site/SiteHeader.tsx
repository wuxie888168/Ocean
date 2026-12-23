"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/client";
import type { Locale } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";

const NAV = [
  ["/", "home"],
  ["/sale", "sale"],
  ["/purchase", "purchase"],
  ["/newbuilding", "newbuilding"],
  ["/record", "record"],
  ["/auction", "auction"],
  ["/services", "services"],
  ["/news", "news"],
  ["/conference", "conference"],
] as const;

export function SiteHeader({
  locale,
  dict,
  memberName,
  phone,
  email,
}: {
  locale: Locale;
  dict: Dictionary;
  memberName?: string | null;
  phone?: string;
  email?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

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
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <span>
            {phone} · {email}
          </span>
          <span>
            {memberName ? (
              <>
                <Link href="/member">{dict.nav.member}</Link>
                {" · "}
                <button className="small secondary" onClick={logout}>
                  {dict.nav.logout}
                </button>
              </>
            ) : (
              <>
                <Link href="/login">{dict.nav.login}</Link>
                {" · "}
                <Link href="/register">{dict.nav.register}</Link>
              </>
            )}
            {" · "}
            <select aria-label="Language" value={locale} onChange={(e) => changeLang(e.target.value)}>
              <option value="EN">English</option>
              <option value="CN">简体中文</option>
              <option value="TL">Filipino</option>
            </select>
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand-block" href="/">
            <div className="brand">OCEAN MARINE</div>
            <div className="subbrand">{dict.brandSub}</div>
          </Link>
          <input id="nav-toggle" className="nav-toggle" type="checkbox" />
          <label className="hamburger" htmlFor="nav-toggle" aria-label="Menu">
            ☰
          </label>
          <nav className="front-nav" aria-label="Website">
            {NAV.map(([href, key]) => (
              <Link
                key={href}
                href={href}
                className={`nav ${pathname === href || (href !== "/" && pathname.startsWith(href)) ? "active" : ""}`}
              >
                {dict.nav[key]}
              </Link>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
