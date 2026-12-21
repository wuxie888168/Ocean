"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Member = {
  id: string;
  code: string;
  name: string;
  email: string;
  status: "ACTIVE" | "DISABLED";
  createdAt: string;
};

export default function Page() {
  const [rows, setRows] = useState<Member[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    setRows(await api<Member[]>(`/api/admin/members?${params.toString()}`));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="stats">
        <div className="stat">
          <span>总会员</span>
          <b>{rows.length}</b>
        </div>
        <div className="stat">
          <span>正常</span>
          <b>{rows.filter((row) => row.status === "ACTIVE").length}</b>
        </div>
        <div className="stat">
          <span>已禁用</span>
          <b>{rows.filter((row) => row.status === "DISABLED").length}</b>
        </div>
      </div>
      <div className="panel">
        <div className="toolbar">
          <input placeholder="搜索编号、姓名或邮箱" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 350 }} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ maxWidth: 150 }}>
            <option value="">全部</option>
            <option value="ACTIVE">正常</option>
            <option value="DISABLED">已禁用</option>
          </select>
          <button onClick={load}>筛选</button>
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>会员编号</th>
                <th>姓名</th>
                <th>邮箱</th>
                <th>注册时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.createdAt.slice(0, 10)}</td>
                  <td>
                    <span className={`pill ${row.status === "ACTIVE" ? "green" : "red"}`}>
                      {row.status === "ACTIVE" ? "正常" : "已禁用"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="small"
                      onClick={async () => {
                        await api(`/api/admin/members/${row.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ status: row.status === "ACTIVE" ? "DISABLED" : "ACTIVE" }),
                        });
                        await load();
                      }}
                    >
                      切换状态
                    </button>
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
