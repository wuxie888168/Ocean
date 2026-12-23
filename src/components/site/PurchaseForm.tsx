"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function PurchaseForm({ dict, types }: { dict: Dictionary; types: Array<{ id: string; name: string }> }) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        try {
          await api("/api/member/purchases", {
            method: "POST",
            body: JSON.stringify({
              title: form.get("title"),
              shipTypeId: form.get("shipTypeId"),
              classSociety: form.get("classSociety"),
              buildPlace: form.get("buildPlace"),
              yearFrom: Number(form.get("yearFrom") || 0) || null,
              yearTo: Number(form.get("yearTo") || 0) || null,
              dwtMin: Number(form.get("dwtMin") || 0) || null,
              dwtMax: Number(form.get("dwtMax") || 0) || null,
              navigationArea: form.get("navigationArea"),
              budgetAmount: Number(form.get("budgetAmount") || 0) || null,
              remarks: form.get("remarks"),
              contactName: form.get("contactName"),
              contactPhone: form.get("contactPhone"),
              contactEmail: form.get("contactEmail"),
              submit: true,
            }),
          });
          router.push("/member/purchases");
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed");
        }
      }}
    >
      <div className="form-grid">
        <input name="title" placeholder={dict.fields.title} required />
        <select name="shipTypeId" required>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
        <input name="classSociety" placeholder={dict.fields.classSociety} />
        <input name="buildPlace" placeholder={dict.fields.buildPlace} />
        <input name="yearFrom" placeholder={dict.fields.yearFrom} />
        <input name="yearTo" placeholder={dict.fields.yearTo} />
        <input name="dwtMin" placeholder={dict.fields.dwtMin} />
        <input name="dwtMax" placeholder={dict.fields.dwtMax} />
        <input name="navigationArea" placeholder={dict.fields.area} />
        <input name="budgetAmount" placeholder={dict.fields.budget} />
        <input name="contactName" placeholder={dict.fields.contactName} />
        <input name="contactPhone" placeholder={dict.fields.contactPhone} />
        <input name="contactEmail" placeholder={dict.fields.contactEmail} />
      </div>
      <div className="field">
        <textarea name="remarks" placeholder={dict.fields.remarks} />
      </div>
      {error ? <div className="notice error">{error}</div> : null}
      <button>{dict.submitReview}</button>
    </form>
  );
}
