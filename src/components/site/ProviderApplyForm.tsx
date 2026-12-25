"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function ProviderApplyForm({
  dict,
  categories,
}: {
  dict: Dictionary;
  categories: Array<{ slug: string; name: string }>;
}) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setError("");
        try {
          await api("/api/member/providers", {
            method: "POST",
            body: JSON.stringify({
              categorySlug: form.get("categorySlug"),
              name: form.get("name"),
              intro: form.get("intro"),
              contactName: form.get("contactName"),
              phone: form.get("phone"),
              email: form.get("email"),
            }),
          });
          setMessage(dict.inquirySuccess);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed");
        }
      }}
    >
      <div className="form-grid">
        <label className="field">
          <span>{dict.nav.services}</span>
          <select name="categorySlug" defaultValue={categories[0]?.slug} required>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{dict.fields.company}</span>
          <input name="name" required />
        </label>
        <label className="field">
          <span>{dict.fields.contactName}</span>
          <input name="contactName" required />
        </label>
        <label className="field">
          <span>{dict.fields.phone}</span>
          <input name="phone" />
        </label>
        <label className="field">
          <span>{dict.fields.email}</span>
          <input name="email" type="email" required />
        </label>
      </div>
      <label className="field">
        <span>{dict.fields.message}</span>
        <textarea name="intro" required />
      </label>
      {error ? <div className="notice error">{error}</div> : null}
      {message ? <div className="notice ok">{message}</div> : null}
      <button>{dict.becomeProvider}</button>
    </form>
  );
}
