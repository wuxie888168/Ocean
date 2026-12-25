"use client";

export function AdminListBar({
  tabs,
  active,
  counts,
  query,
  placeholder = "搜索编号或标题",
  onTab,
  onQuery,
  onSearch,
}: {
  tabs: Array<{ key: string; label: string }>;
  active: string;
  counts?: Record<string, number>;
  query: string;
  placeholder?: string;
  onTab: (key: string) => void;
  onQuery: (value: string) => void;
  onSearch: () => void;
}) {
  return (
    <div className="admin-listbar">
      <div className="status-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={active === tab.key ? "active" : "secondary"}
            onClick={() => onTab(tab.key)}
          >
            {tab.label}
            {typeof counts?.[tab.key] === "number" ? ` (${counts[tab.key]})` : ""}
          </button>
        ))}
      </div>
      <div className="admin-search">
        <input
          value={query}
          placeholder={placeholder}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
        />
        <button type="button" onClick={onSearch}>
          搜索
        </button>
      </div>
    </div>
  );
}
