"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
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
}: {
  locale: Locale;
  dict: Dictionary;
  memberName?: string | null;
  phone?: string;
  email?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const overlay = pathname === "/";

  useEffect(() => {
    const toggle = document.getElementById("nav-toggle") as HTMLInputElement | null;
    if (toggle) toggle.checked = false;
  }, [pathname]);

  async function changeLang(next: string) {
    await api("/api/public/lang", { method: "POST", body: JSON.stringify({ locale: next }) });
    router.refresh();
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function closeMenu() {
    const toggle = document.getElementById("nav-toggle") as HTMLInputElement | null;
    if (toggle) toggle.checked = false;
  }

  function active(href: string) {
    return pathname === href || (href !== "/" && pathname.startsWith(href));
  }

  return (
    <header className={`site-header${overlay ? " overlay" : ""}`}>
      <div className="header-inner">
        <Link className="brand-block" href="/" onClick={closeMenu}>
          <span className="brand-mark">OM</span>
          <span>
            <div className="brand">Ocean Marine</div>
            <div className="subbrand">{dict.brandSub}</div>
          </span>
        </Link>
        <input id="nav-toggle" className="nav-toggle" type="checkbox" />
        <label className="hamburger" htmlFor="nav-toggle" aria-label="Menu">
          ☰
        </label>
        <nav className="front-nav" aria-label="Website">
          {NAV.map(([href, key]) => (
            <div className="nav-item" key={href}>
              <Link href={href} className={`nav ${active(href) ? "active" : ""}`} onClick={closeMenu}>
                {dict.nav[key]}
              </Link>
              {key === "newbuilding" ? (
                <div className="sub-nav">
                  <Link href="/newbuilding?kind=NEWBUILDING" onClick={closeMenu}>
                    {dict.forSaleNew}
                  </Link>
                  <Link href="/newbuilding?kind=PROPOSED" onClick={closeMenu}>
                    {dict.proposed}
                  </Link>
                </div>
              ) : null}
              {key === "record" ? (
                <div className="sub-nav">
                  <Link href="/record?scope=DOMESTIC" onClick={closeMenu}>
                    {dict.domestic}
                  </Link>
                  <Link href="/record?scope=INTERNATIONAL" onClick={closeMenu}>
                    {dict.international}
                  </Link>
                </div>
              ) : null}
              {key === "services" ? (
                <div className="sub-nav">
                  <Link href="/services/financing" onClick={closeMenu}>
                    {dict.services.financing}
                  </Link>
                  <Link href="/services/valuation" onClick={closeMenu}>
                    {dict.services.valuation}
                  </Link>
                  <Link href="/services/inspection" onClick={closeMenu}>
                    {dict.services.inspection}
                  </Link>
                  <Link href="/services/delivery" onClick={closeMenu}>
                    {dict.services.delivery}
                  </Link>
                  <Link href="/services/agency" onClick={closeMenu}>
                    {dict.services.agency}
                  </Link>
                </div>
              ) : null}
            </div>
          ))}
          <div className="nav-mobile-extra">
            <Link href="/sell" onClick={closeMenu}>
              {dict.sellShips}
            </Link>
            <Link href="/buy" onClick={closeMenu}>
              {dict.buyShips}
            </Link>
          </div>
        </nav>
        <div className="header-auth">
          <Link className="header-cta" href="/sell">
            {dict.sell}
          </Link>
          <Link className="header-cta" href="/buy">
            {dict.buy}
          </Link>
          {memberName ? (
            <>
              <Link href="/member">{dict.nav.member}</Link>
              <span className="split">|</span>
              <button className="small secondary" onClick={logout}>
                {dict.nav.logout}
              </button>
            </>
          ) : (
            <>
              <Link href="/login">{dict.nav.login}</Link>
              <span className="split">|</span>
              <Link href="/register">{dict.nav.register}</Link>
            </>
          )}
          <select className="lang-btn" aria-label="Language" value={locale} onChange={(e) => changeLang(e.target.value)}>
            <option value="EN">EN</option>
            <option value="CN">CN</option>
            <option value="TL">TL</option>
          </select>
        </div>
      </div>
    </header>
  );
}
