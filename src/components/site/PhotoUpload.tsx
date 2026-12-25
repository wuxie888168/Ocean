"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function PhotoUpload({
  dict,
  label,
  urls,
  onChange,
  max = 12,
}: {
  dict: Dictionary;
  label: string;
  urls: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const next = [...urls];
      for (const file of Array.from(files)) {
        if (next.length >= max) break;
        const form = new FormData();
        form.set("file", file);
        const row = await api<{ url: string }>("/api/member/media", { method: "POST", body: form });
        next.push(row.url);
      }
      onChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="upload-block">
      <div className="upload-head">
        <strong>{label}</strong>
        <label className="btn secondary upload-btn">
          {busy ? dict.uploading : dict.upload}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            disabled={busy || urls.length >= max}
            onChange={(e) => {
              void addFiles(e.target.files);
              e.currentTarget.value = "";
            }}
          />
        </label>
      </div>
      <p className="muted smalltext">{dict.photoHint}</p>
      {urls.length ? (
        <div className="upload-grid">
          {urls.map((url, index) => (
            <div className={`upload-card${index === 0 ? " cover" : ""}`} key={url}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={label} />
              <div className="upload-card-actions">
                {index === 0 ? <span>{dict.coverPhoto}</span> : (
                  <button type="button" className="small secondary" onClick={() => onChange([url, ...urls.filter((item) => item !== url)])}>
                    {dict.setCover}
                  </button>
                )}
                <button type="button" className="small secondary" onClick={() => onChange(urls.filter((item) => item !== url))}>
                  {dict.removePhoto}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">{dict.photoEmpty}</div>
      )}
      {error ? <div className="notice error">{error}</div> : null}
    </div>
  );
}
