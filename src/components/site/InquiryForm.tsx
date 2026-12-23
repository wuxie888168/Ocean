"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function InquiryForm({
  dict,
  targetName,
  targetCode,
  targetType,
}: {
  dict: Dictionary;
  targetName?: string;
  targetCode?: string;
  targetType?: string;
}) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setError("");
    setSuccess("");
    try {
      const data = await api<{ code: string }>("/api/public/inquiries", {
        method: "POST",
        body: JSON.stringify({
          name: formData.get("name"),
          company: formData.get("company"),
          country: formData.get("country"),
          phone: formData.get("phone"),
          whatsapp: formData.get("whatsapp"),
          email: formData.get("email"),
          message: formData.get("message"),
          targetName,
          targetCode,
          targetType,
        }),
      });
      setSuccess(`${dict.inquirySuccess}: ${data.code}`);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(new FormData(e.currentTarget));
      }}
    >
      {(["name", "company", "country", "phone", "whatsapp", "email"] as const).map((key) => (
        <div className="field" key={key}>
          <label>{dict.fields[key]}</label>
          <input name={key} required={key === "name" || key === "email"} />
        </div>
      ))}
      <div className="field">
        <label>{dict.fields.message}</label>
        <textarea name="message" required value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      {error ? <div className="notice error">{error}</div> : null}
      {success ? <div className="notice ok">{success}</div> : null}
      <button disabled={pending}>{dict.submitInquiry}</button>
    </form>
  );
}
