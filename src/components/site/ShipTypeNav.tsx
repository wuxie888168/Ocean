import Link from "next/link";
import { ShipTypeIcon } from "@/components/site/ShipTypeIcon";

export function ShipTypeNav({
  basePath,
  groups,
  activeType,
  extraQuery,
  label,
}: {
  basePath: string;
  groups: Array<{ slug: string; name: string; children: Array<{ slug: string; name: string }> }>;
  activeType?: string;
  extraQuery?: Record<string, string | undefined>;
  label?: string;
}) {
  const activeGroup = groups.find(
    (group) => group.slug === activeType || group.children.some((child) => child.slug === activeType),
  );

  function href(type?: string) {
    const params = new URLSearchParams();
    Object.entries(extraQuery || {}).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    if (type) params.set("type", type);
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <div className="type-nav">
      {label ? <div className="type-nav-label">{label}</div> : null}
      <div>
        <div className="type-icons">
          {groups.map((group) => (
            <Link key={group.slug} href={href(group.slug)} className={activeGroup?.slug === group.slug ? "on" : ""}>
              <div className="ico">
                <ShipTypeIcon slug={group.slug} />
              </div>
              <div>{group.name}</div>
            </Link>
          ))}
        </div>
        {activeGroup ? (
          <div className="sub-types">
            {activeGroup.children.map((child) => (
              <Link key={child.slug} href={href(child.slug)} className={activeType === child.slug ? "on" : ""}>
                {child.name}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
