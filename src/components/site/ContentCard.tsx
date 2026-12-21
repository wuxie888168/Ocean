import Link from "next/link";
import type { LocalizedContent } from "@/lib/content";
import { CONTENT_PATH } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";

const ICONS: Record<string, string> = {
  SHIP: "⚓",
  SERVICE: "⚒",
  PRODUCT: "▣",
  CASE: "▤",
  NEWS: "▧",
};

export function ContentCard({ item, dict }: { item: LocalizedContent; dict: Dictionary }) {
  return (
    <Link className="item" href={`/${CONTENT_PATH[item.type]}/${item.slug}`}>
      <div className="fakeimg cover">
        {item.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.coverUrl} alt={item.displayName} />
        ) : (
          <div>
            <span>{ICONS[item.type]}</span>
            <br />
            {item.imageNote || item.displayName}
          </div>
        )}
      </div>
      <span className={`pill ${item.status === "PUBLISHED" ? "green" : "amber"}`}>{dict.status[item.status]}</span>
      <h3>{item.displayName}</h3>
      <div className="muted smalltext">{item.displaySubtitle}</div>
      <p>{item.displayDescription}</p>
      <b>{item.displayPrice}</b>
      <div className="smalltext" style={{ color: "#17628c", marginTop: 8 }}>
        {dict.viewDetail}
      </div>
    </Link>
  );
}
