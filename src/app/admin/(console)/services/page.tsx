"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Data = {
  providers: Array<{ id: string; name: string; status: string; category: { nameZh: string } }>;
  applications: Array<{ id: string; code: string; name: string; status: string }>;
};

export default function Page() {
  const [data, setData] = useState<Data | null>(null);
  async function load() {
    setData(await api<Data>("/api/admin/services"));
  }
  useEffect(() => {
    load();
  }, []);
  if (!data) return <div className="panel">加载中...</div>;
  return (
    <>
      <div className="panel">
        <h2>服务商</h2>
        {data.providers.map((row) => (
          <p key={row.id}>
            {row.category.nameZh} · {row.name} · {row.status}{" "}
            <button className="small" onClick={async () => { await api(`/api/admin/services/${row.id}`, { method: "PATCH", body: JSON.stringify({ providerStatus: "APPROVED" }) }); await load(); }}>通过</button>
          </p>
        ))}
      </div>
      <div className="panel">
        <h2>服务申请</h2>
        {data.applications.map((row) => (
          <p key={row.id}>{row.code} · {row.name} · {row.status}</p>
        ))}
      </div>
    </>
  );
}
