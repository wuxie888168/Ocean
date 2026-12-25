"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import { KYC_STATUS_LABEL, STATUS_LABEL, nextKycStatuses } from "@/lib/status";

type Row = {
  id: string;
  code: string;
  name: string;
  email: string;
  kycStatus: string;
  kycDocUrl: string;
  kycNote: string;
  level: string;
  status: string;
};

const TABS = [
  { key: "PENDING", label: "待审核" },
  { key: "APPROVED", label: "已通过" },
  { key: "REJECTED", label: "已驳回" },
  { key: "", label: "全部" },
];

export default function Page() {
  const [rows, setRows] = useState<Row[]>([]);
  const [allRows, setAllRows] = useState<Row[]>([]);
  const [status, setStatus] = useState("PENDING");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function load(nextStatus = status, nextQ = q) {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (nextQ.trim()) params.set("q", nextQ.trim());
    const [filtered, all] = await Promise.all([
      api<Row[]>(`/api/admin/kyc?${params.toString()}`),
      api<Row[]>("/api/admin/kyc"),
    ]);
    setRows(filtered);
    setAllRows(all);
  }

  useEffect(() => {
    load("PENDING", "").catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { "": allRows.length };
    for (const row of allRows) map[row.kycStatus] = (map[row.kycStatus] || 0) + 1;
    return map;
  }, [allRows]);

  async function changeStatus(row: Row, next: string) {
    let kycNote = row.kycNote || "";
    if (next === "REJECTED") {
      kycNote = window.prompt("请填写驳回原因", kycNote || "材料不完整") || "";
      if (!kycNote.trim()) return;
    }
    setBusyId(row.id);
    setError("");
    try {
      const updated = await api<Row>(`/api/admin/members/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({ kycStatus: next, kycNote }),
      });
      setNotice(`${row.code} 认证已更新为${KYC_STATUS_LABEL[updated.kycStatus] || updated.kycStatus}，等级 ${STATUS_LABEL[updated.level] || updated.level}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "认证状态更新失败");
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
        placeholder="搜索会员编号、姓名或邮箱"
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
              <th>会员</th>
              <th>邮箱</th>
              <th>认证</th>
              <th>等级</th>
              <th>账号</th>
              <th>材料</th>
              <th>备注</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.code} {row.name}
                </td>
                <td>{row.email}</td>
                <td>
                  <StatusPill status={row.kycStatus} labels={KYC_STATUS_LABEL} />
                </td>
                <td>{STATUS_LABEL[row.level] || row.level}</td>
                <td>
                  <StatusPill status={row.status} />
                </td>
                <td>{row.kycDocUrl ? <a href={row.kycDocUrl}>查看</a> : "-"}</td>
                <td className="wrap">{row.kycNote || "-"}</td>
                <td>
                  <div className="row-actions">
                    {nextKycStatuses(row.kycStatus)
                      .filter((next) => next !== "PENDING")
                      .map((next) => (
                        <button
                          key={next}
                          className={`small ${next === "REJECTED" ? "secondary" : ""}`}
                          disabled={busyId === row.id}
                          onClick={() => changeStatus(row, next)}
                        >
                          {next === "APPROVED" ? "通过" : "驳回"}
                        </button>
                      ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <div className="empty">{status === "PENDING" ? "暂无待审认证" : "暂无认证记录"}</div> : null}
      </div>
    </div>
  );
}
