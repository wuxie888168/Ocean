"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function PurchaseForm({
  dict,
  types,
  defaults,
}: {
  dict: Dictionary;
  types: Array<{ id: string; name: string }>;
  defaults?: { name?: string; phone?: string; email?: string };
}) {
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
        <label className="field"><span>{dict.fields.title}</span><input name="title" required /></label>
        <label className="field"><span>{dict.fields.shipType}</span>
          <select name="shipTypeId" required defaultValue="">
            <option value="" disabled>{dict.fields.shipType}</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field"><span>{dict.fields.classSociety}</span><input name="classSociety" /></label>
        <label className="field"><span>{dict.fields.buildPlace}</span><input name="buildPlace" /></label>
        <label className="field"><span>{dict.fields.yearFrom}</span><input name="yearFrom" /></label>
        <label className="field"><span>{dict.fields.yearTo}</span><input name="yearTo" /></label>
        <label className="field"><span>{dict.fields.dwtMin}</span><input name="dwtMin" /></label>
        <label className="field"><span>{dict.fields.dwtMax}</span><input name="dwtMax" /></label>
        <label className="field"><span>{dict.fields.area}</span><input name="navigationArea" /></label>
        <label className="field"><span>{dict.fields.budget}</span><input name="budgetAmount" /></label>
        <label className="field"><span>{dict.fields.contactName}</span><input name="contactName" defaultValue={defaults?.name || ""} /></label>
        <label className="field"><span>{dict.fields.contactPhone}</span><input name="contactPhone" defaultValue={defaults?.phone || ""} /></label>
        <label className="field"><span>{dict.fields.contactEmail}</span><input name="contactEmail" defaultValue={defaults?.email || ""} /></label>
      </div>
      <div className="field">
        <textarea name="remarks" placeholder={dict.fields.remarks} />
      </div>
      {error ? <div className="notice error">{error}</div> : null}
      <button>{dict.submitReview}</button>
    </form>
  );
}
