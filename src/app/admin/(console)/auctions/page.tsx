"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Lot = {
  id: string;
  code: string;
  title: string;
  status: string;
  currentPrice: number;
  applications: Array<{ id: string; status: string; member: { name: string; code: string } }>;
};

export default function Page() {
  const [rows, setRows] = useState<Lot[]>([]);
  const [types, setTypes] = useState<Array<{ id: string; nameZh: string; parentId: string | null }>>([]);
  async function load() {
    setRows(await api<Lot[]>("/api/admin/auctions"));
  }
  useEffect(() => {
    load();
    api<Array<{ id: string; nameZh: string; parentId: string | null }>>("/api/admin/ship-types").then(setTypes);
  }, []);
  return (
    <>
      <div className="panel">
        <form
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            await api("/api/admin/auctions", {
              method: "POST",
              body: JSON.stringify({
                title: form.get("title"),
                shipTypeId: form.get("shipTypeId"),
                startPrice: form.get("startPrice"),
                depositAmount: form.get("depositAmount"),
              }),
            });
            await load();
          }}
        >
          <input name="title" placeholder="竞价标题" required />
          <select name="shipTypeId">{types.filter((t) => t.parentId).map((t) => <option key={t.id} value={t.id}>{t.nameZh}</option>)}</select>
          <input name="startPrice" placeholder="起拍价" required />
          <input name="depositAmount" placeholder="保证金" />
          <button>创建并开拍</button>
        </form>
      </div>
      {rows.map((lot) => (
        <div className="panel" key={lot.id}>
          <h3>{lot.code} · {lot.title} · {lot.status} · {lot.currentPrice}</h3>
          {lot.applications.map((app) => (
            <p key={app.id}>
              {app.member.code} {app.member.name} · {app.status}{" "}
              <button className="small" onClick={async () => { await api(`/api/admin/auctions/${lot.id}`, { method: "PATCH", body: JSON.stringify({ applicationId: app.id, applicationStatus: "DEPOSIT_CONFIRMED" }) }); await load(); }}>确认保证金</button>
            </p>
          ))}
        </div>
      ))}
    </>
  );
}
