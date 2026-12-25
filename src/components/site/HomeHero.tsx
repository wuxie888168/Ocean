"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";

export function HomeHero({
  dict,
  news,
  deals,
  saleCount,
}: {
  dict: Dictionary;
  news: Array<{ slug: string; title: string }>;
  deals: Array<{ title: string; desc: string }>;
  saleCount: number;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dealIndex, setDealIndex] = useState(0);

  useEffect(() => {
    if (deals.length < 2) return;
    const timer = window.setInterval(() => setDealIndex((value) => (value + 1) % deals.length), 2800);
    return () => window.clearInterval(timer);
  }, [deals.length]);

  const visibleDeals = deals.length
    ? [0, 1, 2].map((offset) => deals[(dealIndex + offset) % deals.length])
    : [];

  return (
    <section className="home-hero">
      <div className="hero-stage">
        <button className="hero-menu-btn" type="button" onClick={() => setMenuOpen(true)}>
          <span />
          <span />
          <span />
          MENU
        </button>
        <div className="hero-hot">
          <h2>{dict.hotNews}</h2>
          {news.slice(0, 3).map((item) => (
            <Link key={item.slug} href={`/news/${item.slug}`}>
              {item.title}
            </Link>
          ))}
        </div>
        <div className="deal-board">
          <h3>{dict.independentDeal}</h3>
          {visibleDeals.map((deal, index) => (
            <div className={`deal-item${index === 1 ? " is-active" : ""}`} key={`${deal.title}-${index}`}>
              <b>{deal.title}</b>
              <span>{deal.desc}</span>
            </div>
          ))}
        </div>
        <div className="hero-actions">
          <Link className="btn" href="/sell">
            {dict.sellShips} +
          </Link>
          <Link className="btn" href="/buy">
            {dict.buyShips} +
          </Link>
        </div>
        <div className="hero-search">
          <div className="hero-search-btn">⌕</div>
          <form action="/sale" method="get">
            <input name="q" placeholder={dict.searchPlaceholder} />
          </form>
          <Link className="hero-count" href="/sale">
            <b>{saleCount}</b>
            <span>{dict.shipsForSale}</span>
          </Link>
        </div>
      </div>
      <div className={`menu-overlay${menuOpen ? " open" : ""}`}>
        <button className="menu-close" type="button" onClick={() => setMenuOpen(false)}>
          ←
        </button>
        <div className="menu-grid">
          <Link href="/sale">{dict.nav.sale}</Link>
          <Link href="/purchase">{dict.nav.purchase}</Link>
          <Link href="/sale">{dict.advancedSearch}</Link>
          <Link href="/sell">{dict.addVessel}</Link>
          <Link href="/newbuilding">{dict.nav.newbuilding}</Link>
          <Link href="/record">{dict.nav.record}</Link>
          <Link href="/services">{dict.nav.services}</Link>
          <Link href="/news">{dict.nav.news}</Link>
        </div>
      </div>
    </section>
  );
}
