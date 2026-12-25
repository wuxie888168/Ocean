"use client";

import { useEffect, useMemo, useState } from "react";
import type { Content, ContentStatus, ContentTranslation, ContentType } from "@prisma/client";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import { CONTENT_STATUS_LABEL, nextContentStatuses } from "@/lib/status";

type Row = Content & { translations: ContentTranslation[] };

const TABS = [
  { key: "", label: "全部" },
  { key: "PUBLISHED", label: "已发布" },
  { key: "DRAFT", label: "草稿" },
  { key: "PENDING", label: "待审核" },
  { key: "DISABLED", label: "已停用" },
];

export function ContentManager({ type }: { type: ContentType }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [allRows, setAllRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Partial<Row> | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load(search = q, nextStatus = status) {
    const params = new URLSearchParams({ type, q: search });
    if (nextStatus) params.set("status", nextStatus);
    const [filtered, all] = await Promise.all([
      api<Row[]>(`/api/admin/contents?${params.toString()}`),
      api<Row[]>(`/api/admin/contents?type=${type}`),
    ]);
    setRows(filtered);
    setAllRows(all);
  }

  useEffect(() => {
    load("", "").catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { "": allRows.length };
    for (const row of allRows) map[row.status] = (map[row.status] || 0) + 1;
    return map;
  }, [allRows]);

  async function changeStatus(row: Row, next: ContentStatus) {
    try {
      await api(`/api/admin/contents/${row.id}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      setNotice(`${row.code} 已更新为${CONTENT_STATUS_LABEL[next]}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "状态更新失败");
    }
  }

  async function save(form: FormData) {
    const payload = {
      type,
      name: String(form.get("name") || ""),
      subtitle: String(form.get("subtitle") || ""),
      description: String(form.get("description") || ""),
      spec: String(form.get("spec") || ""),
      priceLabel: String(form.get("priceLabel") || ""),
      imageNote: String(form.get("imageNote") || ""),
      coverUrl: String(form.get("coverUrl") || "") || null,
      status: String(form.get("status") || "DRAFT") as ContentStatus,
      translations: [
        {
          locale: "zh-CN",
          name: String(form.get("zhName") || ""),
          subtitle: String(form.get("zhSubtitle") || ""),
          description: String(form.get("zhDescription") || ""),
          spec: String(form.get("zhSpec") || ""),
          priceLabel: String(form.get("priceLabel") || ""),
        },
        {
          locale: "tl",
          name: String(form.get("tlName") || ""),
          subtitle: String(form.get("tlSubtitle") || ""),
          description: String(form.get("tlDescription") || ""),
          spec: String(form.get("tlSpec") || ""),
          priceLabel: String(form.get("priceLabel") || ""),
        },
      ].filter((item) => item.name),
    };
    if (editing?.id) {
      await api(`/api/admin/contents/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) });
    } else {
      await api("/api/admin/contents", { method: "POST", body: JSON.stringify(payload) });
    }
    setEditing(null);
    setNotice("内容已保存");
    await load();
  }

  const zh = editing?.translations?.find((item) => item.locale === "zh-CN");
  const tl = editing?.translations?.find((item) => item.locale === "tl");

  return (
    <div className="panel">
      {error ? <div className="notice error">{error}</div> : null}
      {notice ? <div className="notice ok">{notice}</div> : null}
      <div className="toolbar">
        <button onClick={() => setEditing({ status: "DRAFT" })}>＋ 新增内容</button>
      </div>
      <AdminListBar
        tabs={TABS}
        active={status}
        counts={counts}
        query={q}
        placeholder="搜索编号或名称"
        onTab={(key) => {
          setStatus(key);
          load(q, key).catch((err) => setError(err.message));
        }}
        onQuery={setQ}
        onSearch={() => load().catch((err) => setError(err.message))}
      />
      <div className="tablewrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>编号</th>
              <th>名称</th>
              <th>副标题</th>
              <th>状态</th>
              <th>更新</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td className="wrap">{row.name}</td>
                <td>{row.subtitle || "-"}</td>
                <td>
                  <StatusPill status={row.status} labels={CONTENT_STATUS_LABEL} />
                </td>
                <td>{String(row.updatedAt).slice(0, 10)}</td>
                <td>
                  <div className="row-actions">
                    <button className="small secondary" onClick={() => setEditing(row)}>
                      编辑
                    </button>
                    {nextContentStatuses(row.status).map((next) => (
                      <button key={next} className="small" onClick={() => changeStatus(row, next as ContentStatus)}>
                        {CONTENT_STATUS_LABEL[next]}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <div className="empty">暂无内容</div> : null}
      </div>
      {editing ? (
        <div className="modalback">
          <div className="modal">
            <div className="modalhead">
              <h2>{editing.id ? "编辑资料" : "新增资料"}</h2>
              <button className="secondary" onClick={() => setEditing(null)}>
                关闭
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await save(new FormData(e.currentTarget));
                } catch (err) {
                  setError(err instanceof Error ? err.message : "保存失败");
                }
              }}
            >
              <div className="field">
                <label>名称</label>
                <input name="name" defaultValue={editing.name || ""} required />
              </div>
              <div className="field">
                <label>分类 / 副标题</label>
                <input name="subtitle" defaultValue={editing.subtitle || ""} />
              </div>
              <div className="field">
                <label>详细介绍</label>
                <textarea name="description" defaultValue={editing.description || ""} />
              </div>
              <div className="field">
                <label>参数 / 规格</label>
                <textarea name="spec" defaultValue={editing.spec || ""} />
              </div>
              <div className="field">
                <label>价格 / 询价文案</label>
                <input name="priceLabel" defaultValue={editing.priceLabel || "Request a Quote"} />
              </div>
              <div className="field">
                <label>图片 / 视频说明</label>
                <input name="imageNote" defaultValue={editing.imageNote || ""} />
              </div>
              <div className="field">
                <label>封面 URL</label>
                <input name="coverUrl" defaultValue={editing.coverUrl || ""} placeholder="/uploads/..." />
              </div>
              <div className="field">
                <label>内容状态</label>
                <select name="status" defaultValue={editing.status || "DRAFT"}>
                  {[editing.status || "DRAFT", ...nextContentStatuses(editing.status || "DRAFT")]
                    .filter((item, index, list) => list.indexOf(item) === index)
                    .map((item) => (
                      <option key={item} value={item}>
                        {CONTENT_STATUS_LABEL[item] || item}
                      </option>
                    ))}
                </select>
              </div>
              <h3>简体中文</h3>
              <div className="field">
                <label>中文名称</label>
                <input name="zhName" defaultValue={zh?.name || ""} />
              </div>
              <div className="field">
                <label>中文副标题</label>
                <input name="zhSubtitle" defaultValue={zh?.subtitle || ""} />
              </div>
              <div className="field">
                <label>中文介绍</label>
                <textarea name="zhDescription" defaultValue={zh?.description || ""} />
              </div>
              <div className="field">
                <label>中文规格</label>
                <textarea name="zhSpec" defaultValue={zh?.spec || ""} />
              </div>
              <h3>Filipino</h3>
              <div className="field">
                <label>Filipino name</label>
                <input name="tlName" defaultValue={tl?.name || ""} />
              </div>
              <div className="field">
                <label>Filipino subtitle</label>
                <input name="tlSubtitle" defaultValue={tl?.subtitle || ""} />
              </div>
              <div className="field">
                <label>Filipino description</label>
                <textarea name="tlDescription" defaultValue={tl?.description || ""} />
              </div>
              <div className="field">
                <label>Filipino spec</label>
                <textarea name="tlSpec" defaultValue={tl?.spec || ""} />
              </div>
              <div className="actions">
                <button>保存</button>
                {editing.id ? (
                  <button
                    type="button"
                    className="secondary"
                    onClick={async () => {
                      await api(`/api/admin/contents/${editing.id}`, { method: "DELETE" });
                      setEditing(null);
                      await load();
                    }}
                  >
                    删除
                  </button>
                ) : null}
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
