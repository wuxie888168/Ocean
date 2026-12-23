"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Stats = {
  listings: number;
  purchases: number;
  auctions: number;
  inquiries: number;
  members: number;
  news: number;
  pendingKyc: number;
  recent: Array<{ id: string; code: string; name: string; targetName: string; status: string }>;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    api<Stats>("/api/admin/stats").then(setStats).catch(() => setStats(null));
  }, []);
  if (!stats) return <div className="panel">加载中...</div>;
  return (
    <>
      <div className="stats">
        {[
          ["船源", stats.listings],
          ["求购", stats.purchases],
          ["竞价", stats.auctions],
          ["待处理询价", stats.inquiries],
          ["会员", stats.members],
          ["待审认证", stats.pendingKyc],
          ["新闻", stats.news],
        ].map(([label, value]) => (
          <div className="stat" key={String(label)}>
            <span className="muted">{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2>最近询价</h2>
        {stats.recent.map((row) => (
          <p key={row.id}>{row.code} · {row.name} · {row.targetName} · {row.status}</p>
        ))}
      </div>
    </>
  );
}
