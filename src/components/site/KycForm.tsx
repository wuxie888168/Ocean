"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function KycForm({ dict }: { dict: Dictionary }) {
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        try {
          await api("/api/member/kyc", { method: "POST", body: form });
          setMessage(dict.upload);
        } catch (err) {
          setMessage(err instanceof Error ? err.message : "Failed");
        }
      }}
    >
      <p>{dict.kycLead}</p>
      <input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required />
      {message ? <div className="notice">{message}</div> : null}
      <button>{dict.upload}</button>
    </form>
  );
}
