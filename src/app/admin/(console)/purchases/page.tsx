"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Row = { id: string; code: string; title: string; status: string };

export default function Page() {
  const [rows, setRows] = useState<Row[]>([]);
  async function load() {
    setRows(await api<Row[]>("/api/admin/purchases"));
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="panel tablewrap">
      <table>
        <thead>
          <tr><th>编号</th><th>标题</th><th>状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.code}</td>
              <td>{row.title}</td>
              <td>{row.status}</td>
              <td>
                <button className="small" onClick={async () => { await api(`/api/admin/purchases/${row.id}`, { method: "PATCH", body: JSON.stringify({ status: "PUBLISHED" }) }); await load(); }}>通过</button>
                <button className="small secondary" onClick={async () => { await api(`/api/admin/purchases/${row.id}`, { method: "PATCH", body: JSON.stringify({ status: "REJECTED", rejectReason: "资料不完整" }) }); await load(); }}>驳回</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
