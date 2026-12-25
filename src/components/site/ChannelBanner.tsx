import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";

export function ChannelBanner({
  dict,
  title,
  subtitle,
  actionHref,
  actionLabel,
  promo,
}: {
  dict: Dictionary;
  title: string;
  subtitle: string;
  actionHref: string;
  actionLabel: string;
  promo?: string;
}) {
  return (
    <section className="channel-banner">
      <div className="w1300">
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <p className="promo">{promo || dict.channelPromo}</p>
        <Link className="btn orange" href={actionHref}>
          {actionLabel} ›
        </Link>
      </div>
    </section>
  );
}
