"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Row = { id: string; code: string; name: string; kycStatus: string; kycDocUrl: string; level: string };

export default function Page() {
  const [rows, setRows] = useState<Row[]>([]);
  async function load() {
    setRows(await api<Row[]>("/api/admin/kyc"));
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="panel tablewrap">
      <table>
        <thead><tr><th>会员</th><th>认证</th><th>等级</th><th>材料</th><th>操作</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.code} {row.name}</td>
              <td>{row.kycStatus}</td>
              <td>{row.level}</td>
              <td>{row.kycDocUrl ? <a href={row.kycDocUrl}>查看</a> : "-"}</td>
              <td>
                <button className="small" onClick={async () => { await api(`/api/admin/members/${row.id}`, { method: "PATCH", body: JSON.stringify({ kycStatus: "APPROVED" }) }); await load(); }}>通过</button>
                <button className="small secondary" onClick={async () => { await api(`/api/admin/members/${row.id}`, { method: "PATCH", body: JSON.stringify({ kycStatus: "REJECTED" }) }); await load(); }}>驳回</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
