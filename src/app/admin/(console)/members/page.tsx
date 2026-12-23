"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Member = {
  id: string;
  code: string;
  name: string;
  email: string;
  status: "ACTIVE" | "DISABLED";
  level: "BASIC" | "INTERMEDIATE" | "VIP";
  kycStatus: string;
  createdAt: string;
};

export default function Page() {
  const [rows, setRows] = useState<Member[]>([]);
  async function load() {
    setRows(await api<Member[]>("/api/admin/members"));
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="panel tablewrap">
      <table>
        <thead>
          <tr><th>编号</th><th>姓名</th><th>邮箱</th><th>等级</th><th>认证</th><th>状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.code}</td>
              <td>{row.name}</td>
              <td>{row.email}</td>
              <td>{row.level}</td>
              <td>{row.kycStatus}</td>
              <td>{row.status}</td>
              <td>
                <button className="small" onClick={async () => { await api(`/api/admin/members/${row.id}`, { method: "PATCH", body: JSON.stringify({ status: row.status === "ACTIVE" ? "DISABLED" : "ACTIVE" }) }); await load(); }}>切换状态</button>
                <button className="small" onClick={async () => { await api(`/api/admin/members/${row.id}`, { method: "PATCH", body: JSON.stringify({ level: "VIP" }) }); await load(); }}>开通 VIP</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
