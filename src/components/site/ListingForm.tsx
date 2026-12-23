"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function ListingForm({
  dict,
  types,
  kind = "SECOND_HAND",
}: {
  dict: Dictionary;
  types: Array<{ id: string; name: string }>;
  kind?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        try {
          await api("/api/member/listings", {
            method: "POST",
            body: JSON.stringify({
              kind,
              title: form.get("title"),
              shipTypeId: form.get("shipTypeId"),
              classSociety: form.get("classSociety"),
              flag: form.get("flag"),
              buildPlace: form.get("buildPlace"),
              buildYear: Number(form.get("buildYear") || 0) || null,
              dwt: Number(form.get("dwt") || 0) || null,
              loa: Number(form.get("loa") || 0) || null,
              beam: Number(form.get("beam") || 0) || null,
              depth: Number(form.get("depth") || 0) || null,
              navigationArea: form.get("navigationArea"),
              priceAmount: Number(form.get("priceAmount") || 0) || null,
              vesselName: form.get("vesselName"),
              remarks: form.get("remarks"),
              contactName: form.get("contactName"),
              contactPhone: form.get("contactPhone"),
              contactEmail: form.get("contactEmail"),
              submit: true,
            }),
          });
          router.push("/member/listings");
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
            <option value="" disabled>
              {dict.fields.shipType}
            </option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field"><span>{dict.fields.classSociety}</span><input name="classSociety" /></label>
        <label className="field"><span>{dict.fields.flag}</span><input name="flag" /></label>
        <label className="field"><span>{dict.fields.buildPlace}</span><input name="buildPlace" /></label>
        <label className="field"><span>{dict.fields.buildDate}</span><input name="buildYear" /></label>
        <label className="field"><span>{dict.fields.dwt}</span><input name="dwt" /></label>
        <label className="field"><span>LOA</span><input name="loa" /></label>
        <label className="field"><span>Beam</span><input name="beam" /></label>
        <label className="field"><span>Depth</span><input name="depth" /></label>
        <label className="field"><span>{dict.fields.area}</span><input name="navigationArea" /></label>
        <label className="field"><span>{dict.fields.price}</span><input name="priceAmount" /></label>
        <label className="field"><span>{dict.fields.vesselName}</span><input name="vesselName" /></label>
        <label className="field"><span>{dict.fields.contactName}</span><input name="contactName" /></label>
        <label className="field"><span>{dict.fields.contactPhone}</span><input name="contactPhone" /></label>
        <label className="field"><span>{dict.fields.contactEmail}</span><input name="contactEmail" /></label>
      </div>
      <div className="field">
        <textarea name="remarks" placeholder={dict.fields.remarks} />
      </div>
      {error ? <div className="notice error">{error}</div> : null}
      <button>{dict.submitReview}</button>
    </form>
  );
}
