"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Stats = {
  ships: number;
  services: number;
  products: number;
  inquiries: number;
  members: number;
  news: number;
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
          ["船舶总数", stats.ships],
          ["维修服务", stats.services],
          ["商品总数", stats.products],
          ["待处理询价", stats.inquiries],
          ["会员总数", stats.members],
          ["新闻资讯", stats.news],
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
          <p key={row.id}>
            <b>{row.code}</b> · {row.name} · {row.targetName} · {row.status}
          </p>
        ))}
      </div>
    </>
  );
}
