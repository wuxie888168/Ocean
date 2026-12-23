"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function ServiceApplyForm({
  dict,
  categoryId,
  providerId,
}: {
  dict: Dictionary;
  categoryId: string;
  providerId?: string;
}) {
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        try {
          const data = await api<{ code: string }>("/api/public/services/apply", {
            method: "POST",
            body: JSON.stringify({
              categoryId,
              providerId,
              name: form.get("name"),
              email: form.get("email"),
              phone: form.get("phone"),
              company: form.get("company"),
              shipInfo: form.get("shipInfo"),
              message: form.get("message"),
            }),
          });
          setMessage(`${dict.inquirySuccess}: ${data.code}`);
        } catch (err) {
          setMessage(err instanceof Error ? err.message : "Failed");
        }
      }}
    >
      <div className="form-grid">
        <input name="name" placeholder={dict.fields.name} required />
        <input name="email" placeholder={dict.fields.email} required />
        <input name="phone" placeholder={dict.fields.phone} />
        <input name="company" placeholder={dict.fields.company} />
      </div>
      <div className="field">
        <textarea name="shipInfo" placeholder={dict.fields.shipType} required />
      </div>
      <div className="field">
        <textarea name="message" placeholder={dict.fields.message} required />
      </div>
      {message ? <div className="notice">{message}</div> : null}
      <button>{dict.applyService}</button>
    </form>
  );
}
