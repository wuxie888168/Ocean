"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import { INQUIRY_STATUS_LABEL, nextInquiryStatuses } from "@/lib/status";

type Inquiry = {
  id: string;
  code: string;
  name: string;
  company: string;
  phone: string;
  targetName: string;
  targetCode: string;
  email: string;
  message: string;
  createdAt: string;
  status: string;
};

const TABS = [
  { key: "", label: "全部" },
  { key: "NEW", label: "新询价" },
  { key: "PROCESSING", label: "处理中" },
  { key: "QUOTED", label: "已报价" },
  { key: "NEGOTIATING", label: "洽谈中" },
  { key: "COMPLETED", label: "已完成" },
  { key: "CLOSED", label: "已关闭" },
];

export default function Page() {
  const [rows, setRows] = useState<Inquiry[]>([]);
  const [allRows, setAllRows] = useState<Inquiry[]>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const [detail, setDetail] = useState<Inquiry | null>(null);

  async function load(nextStatus = status, nextQ = q) {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (nextQ.trim()) params.set("q", nextQ.trim());
    const [filtered, all] = await Promise.all([
      api<Inquiry[]>(`/api/admin/inquiries?${params.toString()}`),
      api<Inquiry[]>("/api/admin/inquiries"),
    ]);
    setRows(filtered);
    setAllRows(all);
    if (detail) setDetail(all.find((row) => row.id === detail.id) || null);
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

  async function changeStatus(row: Inquiry, next: string) {
    setBusyId(row.id);
    setError("");
    try {
      const updated = await api<Inquiry>(`/api/admin/inquiries/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      setRows((current) => current.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
      setNotice(`${row.code} 已更新为${INQUIRY_STATUS_LABEL[updated.status] || updated.status}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "状态更新失败");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="panel">
      <h2>客户询价记录</h2>
      {error ? <div className="notice error">{error}</div> : null}
      {notice ? <div className="notice ok">{notice}</div> : null}
      <AdminListBar
        tabs={TABS}
        active={status}
        counts={counts}
        query={q}
        placeholder="搜索编号、客户或询价对象"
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
              <th>询价编号</th>
              <th>客户</th>
              <th>询价对象</th>
              <th>邮箱</th>
              <th>日期</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <button className="small secondary" onClick={() => setDetail(row)}>
                    {row.code}
                  </button>
                </td>
                <td>{row.name}</td>
                <td className="wrap">
                  {row.targetName || "-"}
                  {row.targetCode ? ` · ${row.targetCode}` : ""}
                </td>
                <td>{row.email}</td>
                <td>{row.createdAt.slice(0, 10)}</td>
                <td>
                  <StatusPill status={row.status} labels={INQUIRY_STATUS_LABEL} />
                </td>
                <td>
                  <div className="row-actions">
                    {nextInquiryStatuses(row.status).map((next) => (
                      <button
                        key={next}
                        className={`small ${next === "CLOSED" ? "secondary" : ""}`}
                        disabled={busyId === row.id}
                        onClick={() => changeStatus(row, next)}
                      >
                        {INQUIRY_STATUS_LABEL[next]}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <div className="empty">暂无询价</div> : null}
      </div>
      {detail ? (
        <div className="modalback" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modalhead">
              <h2>{detail.code}</h2>
              <button className="secondary" onClick={() => setDetail(null)}>
                关闭
              </button>
            </div>
            <p>
              当前状态：
              <StatusPill status={detail.status} labels={INQUIRY_STATUS_LABEL} />
            </p>
            <div className="detail-grid">
              <div>
                <b>客户</b>
                {detail.name}
              </div>
              <div>
                <b>公司</b>
                {detail.company || "-"}
              </div>
              <div>
                <b>邮箱</b>
                {detail.email}
              </div>
              <div>
                <b>电话</b>
                {detail.phone || "-"}
              </div>
              <div>
                <b>询价对象</b>
                {detail.targetName || "-"} {detail.targetCode}
              </div>
            </div>
            <p>{detail.message}</p>
            <div className="row-actions">
              {nextInquiryStatuses(detail.status).map((next) => (
                <button key={next} className="small" disabled={busyId === detail.id} onClick={() => changeStatus(detail, next)}>
                  {INQUIRY_STATUS_LABEL[next]}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
