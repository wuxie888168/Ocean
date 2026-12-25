import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";

export function SiteFooter({ dict, address, email, phone }: { dict: Dictionary; address: string; email: string; phone: string }) {
  return (
    <footer className="footer">
      <div className="footer-inner footer-grid">
        <div>
          <h4>Ocean Marine</h4>
          <p>{dict.footer}</p>
          <p>{address}</p>
          <p>
            {phone} · {email}
          </p>
        </div>
        <div>
          <h4>{dict.nav.sale}</h4>
          <p><Link href="/sale">{dict.nav.sale}</Link></p>
          <p><Link href="/purchase">{dict.nav.purchase}</Link></p>
          <p><Link href="/newbuilding">{dict.nav.newbuilding}</Link></p>
          <p><Link href="/auction">{dict.nav.auction}</Link></p>
          <p><Link href="/record">{dict.nav.record}</Link></p>
        </div>
        <div>
          <h4>{dict.helpCenter}</h4>
          <p><Link href="/help">{dict.helpCenter}</Link></p>
          <p><Link href="/sell">{dict.sellShips}</Link></p>
          <p><Link href="/buy">{dict.buyShips}</Link></p>
          <p><Link href="/services">{dict.nav.services}</Link></p>
          <p><Link href="/news">{dict.nav.news}</Link></p>
        </div>
        <div>
          <h4>{dict.nav.about}</h4>
          <p><Link href="/about">{dict.nav.about}</Link></p>
          <p><Link href="/pages/terms">{dict.terms}</Link></p>
          <p><Link href="/pages/privacy">{dict.privacy}</Link></p>
          <p><Link href="/pages/disclaimer">{dict.disclaimer}</Link></p>
          <p><Link href="/sitemap">{dict.sitemap}</Link></p>
        </div>
      </div>
      <div className="footer-copy">Copyright © 2026 Ocean Marine. All Rights Reserved.</div>
    </footer>
  );
}
