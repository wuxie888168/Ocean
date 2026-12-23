import Link from "next/link";

export function Pager({
  page,
  total,
  pageSize,
  basePath,
  query,
  prevLabel,
  nextLabel,
}: {
  page: number;
  total: number;
  pageSize: number;
  basePath: string;
  query: Record<string, string | undefined>;
  prevLabel: string;
  nextLabel: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const makeHref = (nextPage: number) => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    params.set("page", String(nextPage));
    return `${basePath}?${params.toString()}`;
  };
  return (
    <div className="pager">
      {page > 1 ? <Link className="btn secondary" href={makeHref(page - 1)}>{prevLabel}</Link> : null}
      <span className="muted">
        {page} / {pages} · {total}
      </span>
      {page < pages ? <Link className="btn secondary" href={makeHref(page + 1)}>{nextLabel}</Link> : null}
    </div>
  );
}
