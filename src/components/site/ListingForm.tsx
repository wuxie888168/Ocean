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
        <input name="title" placeholder={dict.fields.title} required />
        <select name="shipTypeId" required>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
        <input name="classSociety" placeholder={dict.fields.classSociety} />
        <input name="flag" placeholder={dict.fields.flag} />
        <input name="buildPlace" placeholder={dict.fields.buildPlace} />
        <input name="buildYear" placeholder={dict.fields.buildDate} />
        <input name="dwt" placeholder={dict.fields.dwt} />
        <input name="loa" placeholder="LOA" />
        <input name="beam" placeholder="Beam" />
        <input name="depth" placeholder="Depth" />
        <input name="navigationArea" placeholder={dict.fields.area} />
        <input name="priceAmount" placeholder={dict.fields.price} />
        <input name="vesselName" placeholder={dict.fields.vesselName} />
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
