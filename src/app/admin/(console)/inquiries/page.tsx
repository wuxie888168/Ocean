"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

const STATUSES = ["NEW", "PROCESSING", "QUOTED", "NEGOTIATING", "COMPLETED", "CLOSED"];

type Inquiry = {
  id: string;
  code: string;
  name: string;
  targetName: string;
  email: string;
  createdAt: string;
  status: string;
};

export default function Page() {
  const [rows, setRows] = useState<Inquiry[]>([]);
  async function load() {
    setRows(await api<Inquiry[]>("/api/admin/inquiries"));
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="panel">
      <h2>客户询价记录</h2>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>询价编号</th>
              <th>客户</th>
              <th>询价对象</th>
              <th>邮箱</th>
              <th>日期</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td>{row.name}</td>
                <td>{row.targetName}</td>
                <td>{row.email}</td>
                <td>{row.createdAt.slice(0, 10)}</td>
                <td>
                  <select
                    value={row.status}
                    onChange={async (e) => {
                      await api(`/api/admin/inquiries/${row.id}`, {
                        method: "PATCH",
                        body: JSON.stringify({ status: e.target.value }),
                      });
                      await load();
                    }}
                  >
                    {STATUSES.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
