"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function ConferenceForm({ dict }: { dict: Dictionary }) {
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        try {
          await api("/api/public/conference", {
            method: "POST",
            body: JSON.stringify({
              name: form.get("name"),
              email: form.get("email"),
              company: form.get("company"),
              phone: form.get("phone"),
            }),
          });
          setMessage(dict.inquirySuccess);
        } catch (err) {
          setMessage(err instanceof Error ? err.message : "Failed");
        }
      }}
    >
      <div className="form-grid">
        <input name="name" placeholder={dict.fields.name} required />
        <input name="email" placeholder={dict.fields.email} required />
        <input name="company" placeholder={dict.fields.company} />
        <input name="phone" placeholder={dict.fields.phone} />
      </div>
      {message ? <div className="notice">{message}</div> : null}
      <button>{dict.conferenceRegister}</button>
    </form>
  );
}
