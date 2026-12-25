"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import { KYC_STATUS_LABEL, MEMBER_LEVELS, STATUS_LABEL } from "@/lib/status";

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

const TABS = [
  { key: "", label: "全部" },
  { key: "ACTIVE", label: "正常" },
  { key: "DISABLED", label: "已停用" },
];

export default function Page() {
  const [rows, setRows] = useState<Member[]>([]);
  const [allRows, setAllRows] = useState<Member[]>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function load(nextStatus = status, nextQ = q) {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (nextQ.trim()) params.set("q", nextQ.trim());
    const [filtered, all] = await Promise.all([
      api<Member[]>(`/api/admin/members?${params.toString()}`),
      api<Member[]>("/api/admin/members"),
    ]);
    setRows(filtered);
    setAllRows(all);
  }

  useEffect(() => {
    load("", "").catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { "": allRows.length };
    for (const row of allRows) map[row.status] = (map[row.status] || 0) + 1;
    return map;
  }, [allRows]);

  async function patch(row: Member, body: Record<string, string>) {
    setBusyId(row.id);
    setError("");
    try {
      const updated = await api<Member>(`/api/admin/members/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      setRows((current) => current.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
      setNotice(`${row.code} 已更新`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "会员更新失败");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="panel">
      {error ? <div className="notice error">{error}</div> : null}
      {notice ? <div className="notice ok">{notice}</div> : null}
      <AdminListBar
        tabs={TABS}
        active={status}
        counts={counts}
        query={q}
        placeholder="搜索编号、姓名或邮箱"
        onTab={(key) => {
          setStatus(key);
          load(key, q).catch((err) => setError(err.message));
        }}
        onQuery={setQ}
        onSearch={() => load(status, q).catch((err) => setError(err.message))}
      />
      <div className="tablewrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>编号</th>
              <th>姓名</th>
              <th>邮箱</th>
              <th>等级</th>
              <th>认证</th>
              <th>状态</th>
              <th>注册日期</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td>{row.name}</td>
                <td>{row.email}</td>
                <td>
                  <select
                    value={row.level}
                    disabled={busyId === row.id}
                    onChange={(e) => patch(row, { level: e.target.value })}
                  >
                    {MEMBER_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {STATUS_LABEL[level]}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <StatusPill status={row.kycStatus} labels={KYC_STATUS_LABEL} />
                </td>
                <td>
                  <StatusPill status={row.status} />
                </td>
                <td>{row.createdAt.slice(0, 10)}</td>
                <td>
                  <div className="row-actions">
                    <button
                      className="small"
                      disabled={busyId === row.id}
                      onClick={() => patch(row, { status: row.status === "ACTIVE" ? "DISABLED" : "ACTIVE" })}
                    >
                      {row.status === "ACTIVE" ? "停用" : "启用"}
                    </button>
                    {row.level !== "VIP" ? (
                      <button className="small secondary" disabled={busyId === row.id} onClick={() => patch(row, { level: "VIP" })}>
                        开通 VIP
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <div className="empty">暂无会员</div> : null}
      </div>
    </div>
  );
}
