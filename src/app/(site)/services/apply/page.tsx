"use client";

import { useState } from "react";
import { api } from "@/lib/client";

export default function ProviderApplyPage() {
  const [message, setMessage] = useState("");
  return (
    <div className="shell">
      <div className="panel narrow wide">
        <h1>Service provider application</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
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
              setMessage("Application submitted");
            } catch (err) {
              setMessage(err instanceof Error ? err.message : "Failed");
            }
          }}
        >
          <div className="field"><label>Category slug</label><input name="categorySlug" defaultValue="valuation" required /></div>
          <div className="field"><label>Company</label><input name="name" required /></div>
          <div className="field"><label>Introduction</label><textarea name="intro" required /></div>
          <div className="field"><label>Contact</label><input name="contactName" required /></div>
          <div className="field"><label>Phone</label><input name="phone" /></div>
          <div className="field"><label>Email</label><input name="email" type="email" required /></div>
          {message ? <div className="notice">{message}</div> : null}
          <button>Submit</button>
        </form>
      </div>
    </div>
  );
}
