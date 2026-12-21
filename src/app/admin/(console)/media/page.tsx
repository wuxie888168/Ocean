"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Media = {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  altText: string;
  module: string;
};

export default function Page() {
  const [rows, setRows] = useState<Media[]>([]);
  const [error, setError] = useState("");

  async function load() {
    setRows(await api<Media[]>("/api/admin/media"));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="panel">
      <form
        className="toolbar"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          try {
            await api("/api/admin/media", { method: "POST", body: new FormData(e.currentTarget) });
            e.currentTarget.reset();
            await load();
          } catch (err) {
            setError(err instanceof Error ? err.message : "上传失败");
          }
        }}
      >
        <input name="file" type="file" accept=".jpg,.jpeg,.png,.webp,.mp4" required />
        <input name="altText" placeholder="替代文字" />
        <input name="module" placeholder="所属模块，如 Ships" />
        <button>上传</button>
      </form>
      {error ? <div className="notice error">{error}</div> : null}
      <div className="media-grid">
        {rows.map((row) => (
          <div className="media-card panel" key={row.id}>
            {row.mimeType.startsWith("video") ? (
              <video src={row.url} controls />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={row.url} alt={row.altText || row.filename} />
            )}
            <p className="smalltext">{row.filename}</p>
            <p className="muted smalltext">{row.url}</p>
            <button
              className="small secondary"
              onClick={async () => {
                await api(`/api/admin/media/${row.id}`, { method: "DELETE" });
                await load();
              }}
            >
              删除
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
