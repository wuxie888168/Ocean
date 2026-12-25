"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import { PURCHASE_STATUS_LABEL, nextPurchaseStatuses, purchaseActionLabel } from "@/lib/status";

type Row = {
  id: string;
  code: string;
  title: string;
  status: string;
  classSociety: string;
  buildPlace: string;
  yearFrom: number | null;
  yearTo: number | null;
  dwtMin: number | null;
  dwtMax: number | null;
  navigationArea: string;
  rejectReason: string;
  publishedAt: string | null;
  shipType: { nameZh: string };
  member: { code: string; name: string } | null;
};

const TABS = [
  { key: "", label: "全部" },
  { key: "PENDING", label: "待审核" },
  { key: "PUBLISHED", label: "已发布" },
  { key: "REJECTED", label: "已驳回" },
  { key: "CLOSED", label: "已关闭" },
  { key: "DISABLED", label: "已停用" },
  { key: "DRAFT", label: "草稿" },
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
      api<Row[]>(`/api/admin/purchases?${params.toString()}`),
      api<Row[]>("/api/admin/purchases"),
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
    for (const row of allRows) map[row.status] = (map[row.status] || 0) + 1;
    return map;
  }, [allRows]);

  async function changeStatus(row: Row, next: string) {
    let rejectReason = "";
    if (next === "REJECTED") {
      rejectReason = window.prompt("请填写驳回原因", row.rejectReason || "资料不完整") || "";
      if (!rejectReason.trim()) return;
    }
    setBusyId(row.id);
    setError("");
    try {
      const updated = await api<Row>(`/api/admin/purchases/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next, rejectReason }),
      });
      setRows((current) => current.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
      setNotice(`${row.code} 已更新为${PURCHASE_STATUS_LABEL[updated.status] || updated.status}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "状态更新失败");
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
              <th>标题</th>
              <th>船型</th>
              <th>船级</th>
              <th>建造地</th>
              <th>年份</th>
              <th>载重吨</th>
              <th>航区</th>
              <th>发布方</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td className="wrap">{row.title}</td>
                <td>{row.shipType.nameZh}</td>
                <td>{row.classSociety || "-"}</td>
                <td>{row.buildPlace || "-"}</td>
                <td>
                  {row.yearFrom || row.yearTo ? `${row.yearFrom ?? "-"} - ${row.yearTo ?? "-"}` : "-"}
                </td>
                <td>{row.dwtMin || row.dwtMax ? `${row.dwtMin ?? "-"} - ${row.dwtMax ?? "-"}` : "-"}</td>
                <td>{row.navigationArea || "-"}</td>
                <td>{row.member ? `${row.member.code} ${row.member.name}` : "平台"}</td>
                <td>
                  <StatusPill status={row.status} labels={PURCHASE_STATUS_LABEL} />
                </td>
                <td>
                  <div className="row-actions">
                    {nextPurchaseStatuses(row.status).map((next) => (
                      <button
                        key={next}
                        className={`small ${next === "REJECTED" || next === "DISABLED" || next === "CLOSED" ? "secondary" : ""}`}
                        disabled={busyId === row.id}
                        onClick={() => changeStatus(row, next)}
                      >
                        {purchaseActionLabel(row.status, next)}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <div className="empty">{status === "PENDING" ? "暂无待审核求购" : "暂无求购记录"}</div> : null}
      </div>
    </div>
  );
}
