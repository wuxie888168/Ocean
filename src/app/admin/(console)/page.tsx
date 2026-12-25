"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { StatusPill } from "@/components/admin/StatusPill";
import { INQUIRY_STATUS_LABEL } from "@/lib/status";

type Stats = {
  listings: number;
  pendingListings: number;
  purchases: number;
  pendingPurchases: number;
  auctions: number;
  openAuctions: number;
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
          ["船源", stats.listings, "/admin/listings"],
          ["待审船源", stats.pendingListings, "/admin/listings"],
          ["求购", stats.purchases, "/admin/purchases"],
          ["待审求购", stats.pendingPurchases, "/admin/purchases"],
          ["竞价中", stats.openAuctions, "/admin/auctions"],
          ["待处理询价", stats.inquiries, "/admin/inquiries"],
          ["会员", stats.members, "/admin/members"],
          ["待审认证", stats.pendingKyc, "/admin/kyc"],
        ].map(([label, value, href]) => (
          <Link className="stat" key={String(label)} href={String(href)} style={{ textDecoration: "none" }}>
            <span className="muted">{label}</span>
            <b>{value}</b>
          </Link>
        ))}
      </div>
      <div className="panel">
        <h2>最近询价</h2>
        <div className="tablewrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>编号</th>
                <th>客户</th>
                <th>对象</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.targetName}</td>
                  <td>
                    <StatusPill status={row.status} labels={INQUIRY_STATUS_LABEL} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
