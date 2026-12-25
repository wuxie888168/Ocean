"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function FileSlot({
  dict,
  label,
  required,
  url,
  kind,
  accept,
  onChange,
}: {
  dict: Dictionary;
  label: string;
  required?: boolean;
  url?: string;
  kind: "doc" | "video";
  accept: string;
  onChange: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("kind", kind);
      const row = await api<{ url: string }>("/api/member/media", { method: "POST", body: form });
      onChange(row.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="file-slot">
      <div className="file-slot-head">
        <strong>
          {label}
          {required ? <i className="req">*</i> : null}
        </strong>
        <label className="btn secondary upload-btn">
          {busy ? dict.uploading : dict.upload}
          <input
            type="file"
            accept={accept}
            hidden
            disabled={busy}
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.currentTarget.value = "";
            }}
          />
        </label>
      </div>
      {url ? (
        <div className="file-slot-preview">
          {url.endsWith(".pdf") || url.endsWith(".mp4") ? (
            <a href={url} target="_blank" rel="noreferrer">
              {url.split("/").pop()}
            </a>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={label} />
          )}
          <button type="button" className="small secondary" onClick={() => onChange("")}>
            {dict.removePhoto}
          </button>
        </div>
      ) : (
        <div className="muted smalltext">{dict.photoEmpty}</div>
      )}
      {error ? <div className="notice error">{error}</div> : null}
    </div>
  );
}
