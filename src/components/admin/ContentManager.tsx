"use client";

import { useEffect, useState } from "react";
import type { Content, ContentStatus, ContentTranslation, ContentType } from "@prisma/client";
import { api } from "@/lib/client";

type Row = Content & { translations: ContentTranslation[] };

const STATUSES: ContentStatus[] = ["PUBLISHED", "DRAFT", "PENDING", "DISABLED"];

export function ContentManager({ type }: { type: ContentType }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Partial<Row> | null>(null);
  const [error, setError] = useState("");

  async function load(search = q) {
    const data = await api<Row[]>(`/api/admin/contents?type=${type}&q=${encodeURIComponent(search)}`);
    setRows(data);
  }

  useEffect(() => {
    load("").catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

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
    await load();
  }

  const zh = editing?.translations?.find((item) => item.locale === "zh-CN");
  const tl = editing?.translations?.find((item) => item.locale === "tl");

  return (
    <div className="panel">
      {error ? <div className="notice error">{error}</div> : null}
      <div className="toolbar">
        <input
          placeholder="搜索编号或名称"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          style={{ maxWidth: 320 }}
        />
        <button onClick={() => load()}>搜索</button>
        <button onClick={() => setEditing({ status: "DRAFT" })}>＋ 新增内容</button>
      </div>
      <div className="grid">
        {rows.map((row) => (
          <article className="item" key={row.id} onClick={() => setEditing(row)}>
            <span className="pill">{row.status}</span>
            <h3>{row.name}</h3>
            <p>
              {row.code} · {row.subtitle}
            </p>
            <span className="muted smalltext">查看 / 编辑 →</span>
          </article>
        ))}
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
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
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
