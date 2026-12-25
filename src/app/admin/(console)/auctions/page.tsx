"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import {
  AUCTION_APP_STATUS_LABEL,
  AUCTION_STATUS_LABEL,
  nextAuctionAppStatuses,
  nextAuctionStatuses,
} from "@/lib/status";

type Lot = {
  id: string;
  code: string;
  title: string;
  status: string;
  currentPrice: number;
  startPrice: number;
  depositAmount: number;
  currency: string;
  endAt: string;
  shipType: { nameZh: string };
  applications: Array<{ id: string; status: string; member: { name: string; code: string } }>;
  bids: Array<{ id: string }>;
};

const TABS = [
  { key: "", label: "全部" },
  { key: "OPEN", label: "竞价中" },
  { key: "PENDING", label: "待开拍" },
  { key: "CLOSED", label: "已截止" },
  { key: "WON", label: "已中标" },
  { key: "FAILED", label: "流拍" },
  { key: "DRAFT", label: "草稿" },
];

export default function Page() {
  const [rows, setRows] = useState<Lot[]>([]);
  const [types, setTypes] = useState<Array<{ id: string; nameZh: string; parentId: string | null }>>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function load() {
    setRows(await api<Lot[]>("/api/admin/auctions"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
    api<Array<{ id: string; nameZh: string; parentId: string | null }>>("/api/admin/ship-types").then(setTypes);
  }, []);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (status && row.status !== status) return false;
      if (!q.trim()) return true;
      const text = `${row.code} ${row.title} ${row.shipType?.nameZh || ""}`.toLowerCase();
      return text.includes(q.trim().toLowerCase());
    });
  }, [rows, status, q]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { "": rows.length };
    for (const row of rows) map[row.status] = (map[row.status] || 0) + 1;
    return map;
  }, [rows]);

  async function changeLot(row: Lot, next: string) {
    setBusyId(row.id);
    setError("");
    try {
      await api(`/api/admin/auctions/${row.id}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      setNotice(`${row.code} 已更新为${AUCTION_STATUS_LABEL[next] || next}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "状态更新失败");
    } finally {
      setBusyId("");
    }
  }

  async function changeApp(lot: Lot, appId: string, next: string) {
    setBusyId(appId);
    setError("");
    try {
      await api(`/api/admin/auctions/${lot.id}`, {
        method: "PATCH",
        body: JSON.stringify({ applicationId: appId, applicationStatus: next }),
      });
      setNotice(`报名状态已更新为${AUCTION_APP_STATUS_LABEL[next] || next}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "报名状态更新失败");
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      <div className="panel">
        <form
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            const formEl = e.currentTarget;
            const form = new FormData(formEl);
            try {
              await api("/api/admin/auctions", {
                method: "POST",
                body: JSON.stringify({
                  title: form.get("title"),
                  shipTypeId: form.get("shipTypeId"),
                  startPrice: form.get("startPrice"),
                  depositAmount: form.get("depositAmount"),
                }),
              });
              formEl.reset();
              setNotice("竞价已开拍");
              await load();
            } catch (err) {
              setError(err instanceof Error ? err.message : "创建失败");
            }
          }}
        >
          <input name="title" placeholder="竞价标题" required />
          <select name="shipTypeId">
            {types.filter((t) => t.parentId).map((t) => (
              <option key={t.id} value={t.id}>
                {t.nameZh}
              </option>
            ))}
          </select>
          <input name="startPrice" placeholder="起拍价" required />
          <input name="depositAmount" placeholder="保证金" />
          <button>创建并开拍</button>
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
          placeholder="搜索竞价编号或标题"
          onTab={setStatus}
          onQuery={setQ}
          onSearch={() => undefined}
        />
        <div className="tablewrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>编号</th>
                <th>标题</th>
                <th>船型</th>
                <th>起拍价</th>
                <th>当前价</th>
                <th>保证金</th>
                <th>截止</th>
                <th>出价</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lot) => (
                <tr key={lot.id}>
                  <td>{lot.code}</td>
                  <td className="wrap">{lot.title}</td>
                  <td>{lot.shipType?.nameZh || "-"}</td>
                  <td>
                    {lot.currency} {lot.startPrice}
                  </td>
                  <td>
                    {lot.currency} {lot.currentPrice}
                  </td>
                  <td>
                    {lot.currency} {lot.depositAmount}
                  </td>
                  <td>{lot.endAt.slice(0, 16).replace("T", " ")}</td>
                  <td>{lot.bids.length}</td>
                  <td>
                    <StatusPill status={lot.status} labels={AUCTION_STATUS_LABEL} />
                  </td>
                  <td>
                    <div className="row-actions">
                      {nextAuctionStatuses(lot.status).map((next) => (
                        <button key={next} className="small" disabled={busyId === lot.id} onClick={() => changeLot(lot, next)}>
                          {AUCTION_STATUS_LABEL[next]}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length ? <div className="empty">暂无竞价</div> : null}
        </div>
      </div>
      {filtered.map((lot) => (
        <div className="panel" key={`${lot.id}-apps`}>
          <h3>
            {lot.code} 报名 · {lot.applications.length} 人
          </h3>
          {lot.applications.length ? (
            <div className="tablewrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>会员</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {lot.applications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        {app.member.code} {app.member.name}
                      </td>
                      <td>
                        <StatusPill status={app.status} labels={AUCTION_APP_STATUS_LABEL} />
                      </td>
                      <td>
                        <div className="row-actions">
                          {nextAuctionAppStatuses(app.status).map((next) => (
                            <button
                              key={next}
                              className={`small ${next === "REJECTED" ? "secondary" : ""}`}
                              disabled={busyId === app.id}
                              onClick={() => changeApp(lot, app.id, next)}
                            >
                              {next === "DEPOSIT_CONFIRMED" ? "确认保证金" : AUCTION_APP_STATUS_LABEL[next]}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">暂无报名</div>
          )}
        </div>
      ))}
    </>
  );
}
