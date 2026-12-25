"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import { LISTING_STATUS_LABEL, listingActionLabel, nextListingStatuses } from "@/lib/status";

type Row = {
  id: string;
  code: string;
  title: string;
  status: string;
  kind: string;
  dwt: number | null;
  classSociety: string;
  flag: string;
  buildPlace: string;
  buildYear: number | null;
  buildMonth: number | null;
  priceAmount: number | null;
  priceCurrency: string;
  vesselName: string;
  rejectReason: string;
  publishedAt: string | null;
  updatedAt: string;
  shipType: { nameZh: string };
  member: { code: string; name: string } | null;
};

const TABS = [
  { key: "", label: "全部" },
  { key: "PENDING", label: "待审核" },
  { key: "PUBLISHED", label: "在售" },
  { key: "REJECTED", label: "已驳回" },
  { key: "SOLD", label: "已售" },
  { key: "DISABLED", label: "已停用" },
  { key: "DRAFT", label: "草稿" },
];

export function ListingAdmin({ kind }: { kind?: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [allRows, setAllRows] = useState<Row[]>([]);
  const [types, setTypes] = useState<Array<{ id: string; nameZh: string; parentId: string | null }>>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [detail, setDetail] = useState<Row | null>(null);
  const [busyId, setBusyId] = useState("");

  async function load(nextStatus = status, nextQ = q) {
    const params = new URLSearchParams();
    if (kind) params.set("kind", kind);
    if (nextStatus) params.set("status", nextStatus);
    if (nextQ.trim()) params.set("q", nextQ.trim());
    const [filtered, all] = await Promise.all([
      api<Row[]>(`/api/admin/listings?${params.toString()}`),
      api<Row[]>(`/api/admin/listings?${kind ? `kind=${kind}` : ""}`),
    ]);
    setRows(filtered);
    setAllRows(all);
    if (detail) {
      const fresh = all.find((row) => row.id === detail.id) || null;
      setDetail(fresh);
    }
  }

  useEffect(() => {
    load("", "").catch((err) => setError(err.message));
    api<Array<{ id: string; nameZh: string; parentId: string | null }>>("/api/admin/ship-types").then(setTypes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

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
      const updated = await api<Row>(`/api/admin/listings/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next, rejectReason }),
      });
      setRows((current) => current.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
      setNotice(`${row.code} 已更新为${LISTING_STATUS_LABEL[updated.status] || updated.status}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "状态更新失败");
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      <div className="panel">
        <h2>录入船源</h2>
        <form
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            const formEl = e.currentTarget;
            const form = new FormData(formEl);
            try {
              await api("/api/admin/listings", {
                method: "POST",
                body: JSON.stringify({
                  kind: kind || "SECOND_HAND",
                  title: form.get("title"),
                  shipTypeId: form.get("shipTypeId"),
                  classSociety: form.get("classSociety"),
                  flag: form.get("flag"),
                  buildPlace: form.get("buildPlace"),
                  buildYear: form.get("buildYear"),
                  dwt: form.get("dwt"),
                  loa: form.get("loa"),
                  beam: form.get("beam"),
                  depth: form.get("depth"),
                  priceAmount: form.get("priceAmount"),
                  vesselName: form.get("vesselName"),
                  remarks: form.get("remarks") || "Admin listing",
                  status: "PUBLISHED",
                }),
              });
              formEl.reset();
              setNotice("船源已发布");
              await load();
            } catch (err) {
              setError(err instanceof Error ? err.message : "发布失败");
            }
          }}
        >
          <input name="title" placeholder="标题" required />
          <select name="shipTypeId" required>
            {types.filter((type) => type.parentId).map((type) => (
              <option key={type.id} value={type.id}>
                {type.nameZh}
              </option>
            ))}
          </select>
          <input name="classSociety" placeholder="船级" />
          <input name="flag" placeholder="船旗" />
          <input name="buildPlace" placeholder="建造地" />
          <input name="buildYear" placeholder="建造年份" />
          <input name="dwt" placeholder="载重吨" />
          <input name="loa" placeholder="总长" />
          <input name="beam" placeholder="型宽" />
          <input name="depth" placeholder="型深" />
          <input name="priceAmount" placeholder="售价" />
          <input name="vesselName" placeholder="船名" />
          <button>发布</button>
        </form>
      </div>
      {error ? <div className="notice error">{error}</div> : null}
      {notice ? <div className="notice ok">{notice}</div> : null}
      <div className="panel">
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
                <th>船旗</th>
                <th>建造地</th>
                <th>载重吨</th>
                <th>售价</th>
                <th>发布方</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td className="wrap">
                    <button className="small secondary" onClick={() => setDetail(row)}>
                      {row.title}
                    </button>
                  </td>
                  <td>{row.shipType.nameZh}</td>
                  <td>{row.classSociety || "-"}</td>
                  <td>{row.flag || "-"}</td>
                  <td>{row.buildPlace || "-"}</td>
                  <td>{row.dwt ?? "-"}</td>
                  <td>{row.priceAmount != null ? `${row.priceCurrency} ${row.priceAmount}` : "-"}</td>
                  <td>{row.member ? `${row.member.code} ${row.member.name}` : "平台"}</td>
                  <td>
                    <StatusPill status={row.status} labels={LISTING_STATUS_LABEL} />
                  </td>
                  <td>
                    <div className="row-actions">
                      {nextListingStatuses(row.status).map((next) => (
                        <button
                          key={next}
                          className={`small ${next === "REJECTED" || next === "DISABLED" ? "secondary" : ""}`}
                          disabled={busyId === row.id}
                          onClick={() => changeStatus(row, next)}
                        >
                          {listingActionLabel(row.status, next)}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length ? <div className="empty">暂无船源</div> : null}
        </div>
      </div>
      {detail ? (
        <div className="modalback" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modalhead">
              <h2>
                {detail.code} · {detail.title}
              </h2>
              <button className="secondary" onClick={() => setDetail(null)}>
                关闭
              </button>
            </div>
            <p>
              当前状态：
              <StatusPill status={detail.status} labels={LISTING_STATUS_LABEL} />
            </p>
            <div className="detail-grid">
              <div>
                <b>船型</b>
                {detail.shipType.nameZh}
              </div>
              <div>
                <b>船名</b>
                {detail.vesselName || "-"}
              </div>
              <div>
                <b>船级 / 船旗</b>
                {detail.classSociety || "-"} / {detail.flag || "-"}
              </div>
              <div>
                <b>建造</b>
                {detail.buildPlace || "-"} {detail.buildYear || "-"}
                {detail.buildMonth ? `-${detail.buildMonth}` : ""}
              </div>
              <div>
                <b>载重吨</b>
                {detail.dwt ?? "-"}
              </div>
              <div>
                <b>售价</b>
                {detail.priceAmount != null ? `${detail.priceCurrency} ${detail.priceAmount}` : "-"}
              </div>
              <div>
                <b>发布方</b>
                {detail.member ? `${detail.member.code} ${detail.member.name}` : "平台"}
              </div>
              <div>
                <b>驳回原因</b>
                {detail.rejectReason || "-"}
              </div>
            </div>
            <div className="row-actions">
              {nextListingStatuses(detail.status).map((next) => (
                <button key={next} className="small" disabled={busyId === detail.id} onClick={() => changeStatus(detail, next)}>
                  {listingActionLabel(detail.status, next)}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
