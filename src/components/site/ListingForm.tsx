"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileSlot } from "@/components/site/FileSlot";
import { PhotoUpload } from "@/components/site/PhotoUpload";
import { api } from "@/lib/client";
import type { Locale } from "@/lib/constants";
import {
  AREA_OPTIONS,
  CERT_SLOTS,
  CLASS_OPTIONS,
  CURRENCY_OPTIONS,
  extraFieldsFor,
  FLAG_OPTIONS,
  optionLabel,
  PLACE_OPTIONS,
  PUBLISH_ROLES,
  VIDEO_SLOTS,
} from "@/lib/listing-fields";
import type { Dictionary } from "@/lib/i18n";

type Group = {
  id: string;
  slug: string;
  name: string;
  children: Array<{ id: string; slug: string; name: string }>;
};

type Initial = {
  id?: string;
  shipTypeId?: string;
  parentId?: string;
  vesselName?: string;
  imo?: string;
  classSociety?: string;
  flag?: string;
  buildPlace?: string;
  buildYear?: number | null;
  buildMonth?: number | null;
  navigationArea?: string;
  priceAmount?: number | null;
  priceCurrency?: string;
  loa?: number | null;
  beam?: number | null;
  depth?: number | null;
  draft?: number | null;
  dwt?: number | null;
  gt?: number | null;
  nt?: number | null;
  remarks?: string;
  operatingStatus?: string;
  maintenance?: string;
  surveyNote?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  photos?: string[];
  extraSpecs?: Record<string, unknown>;
};

export function ListingForm({
  dict,
  locale,
  groups,
  kind = "SECOND_HAND",
  defaults,
  initial,
}: {
  dict: Dictionary;
  locale: Locale;
  groups: Group[];
  kind?: string;
  defaults?: { name?: string; phone?: string; email?: string; posterRole?: string };
  initial?: Initial;
}) {
  const router = useRouter();
  const extra = (initial?.extraSpecs || {}) as Record<string, unknown>;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tab, setTab] = useState<"certs" | "photos" | "videos">("certs");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [parentId, setParentId] = useState(initial?.parentId || "");
  const [shipTypeId, setShipTypeId] = useState(initial?.shipTypeId || "");
  const [photos, setPhotos] = useState<string[]>(initial?.photos || []);
  const [certFiles, setCertFiles] = useState<Record<string, string>>((extra.certFiles as Record<string, string>) || {});
  const [videos, setVideos] = useState<Record<string, string>>((extra.videos as Record<string, string>) || {});
  const [values, setValues] = useState<Record<string, string>>({
    vesselName: initial?.vesselName || "",
    imo: initial?.imo || "",
    classSociety: initial?.classSociety || "",
    flag: initial?.flag || "",
    buildPlace: initial?.buildPlace || "",
    buildYear: initial?.buildYear ? String(initial.buildYear) : "",
    buildMonth: initial?.buildMonth ? String(initial.buildMonth) : "",
    navigationArea: initial?.navigationArea || "",
    portOfRegistry: String(extra.portOfRegistry || ""),
    priceCurrency: initial?.priceCurrency || "USD",
    priceAmount: initial?.priceAmount != null ? String(initial.priceAmount) : "",
    loa: initial?.loa != null ? String(initial.loa) : "",
    beam: initial?.beam != null ? String(initial.beam) : "",
    depth: initial?.depth != null ? String(initial.depth) : "",
    draft: initial?.draft != null ? String(initial.draft) : "",
    dwt: initial?.dwt != null ? String(initial.dwt) : "",
    gt: initial?.gt != null ? String(initial.gt) : "",
    nt: initial?.nt != null ? String(initial.nt) : "",
    operatingStatus: initial?.operatingStatus || "YES",
    maintenance: initial?.maintenance || "FAIR",
    surveyNote: initial?.surveyNote || "",
    remarks: initial?.remarks || "",
    contactName: initial?.contactName || defaults?.name || "",
    contactPhone: initial?.contactPhone || defaults?.phone || "",
    contactEmail: initial?.contactEmail || defaults?.email || "",
    publisherRole: String(extra.publisherRole || defaults?.posterRole || "SHIPOWNER"),
    agree: "",
    ...Object.fromEntries(
      Object.entries(extra)
        .filter(([key]) => !["certFiles", "videos", "enginePhotos", "portOfRegistry", "publisherRole"].includes(key))
        .map(([key, value]) => [key, String(value ?? "")]),
    ),
  });

  const parent = groups.find((group) => group.id === parentId);
  const child = parent?.children.find((item) => item.id === shipTypeId);
  const extraFields = useMemo(() => extraFieldsFor(parent?.slug), [parent?.slug]);

  function setValue(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function payload(submit: boolean) {
    return {
      kind,
      title: values.vesselName,
      shipTypeId,
      classSociety: values.classSociety,
      flag: values.flag,
      buildPlace: values.buildPlace,
      buildYear: Number(values.buildYear || 0) || null,
      buildMonth: Number(values.buildMonth || 0) || null,
      dwt: Number(values.dwt || 0) || null,
      loa: Number(values.loa || 0) || null,
      beam: Number(values.beam || 0) || null,
      depth: Number(values.depth || 0) || null,
      draft: Number(values.draft || 0) || null,
      gt: Number(values.gt || 0) || null,
      nt: Number(values.nt || 0) || null,
      teu: Number(values.teu || 0) || null,
      navigationArea: values.navigationArea,
      priceAmount: Number(values.priceAmount || 0) || null,
      priceCurrency: values.priceCurrency,
      vesselName: values.vesselName,
      imo: values.imo,
      remarks: values.remarks,
      contactName: values.contactName,
      contactPhone: values.contactPhone,
      contactEmail: values.contactEmail,
      posterRole: values.publisherRole,
      operatingStatus: values.operatingStatus,
      maintenance: values.maintenance,
      surveyNote: values.surveyNote,
      photos,
      coverUrl: photos[0] || null,
      extraSpecs: {
        certFiles,
        videos,
        enginePhotos: [],
        portOfRegistry: values.portOfRegistry,
        publisherRole: values.publisherRole,
        ...Object.fromEntries(extraFields.map((field) => [field.key, values[field.key] || ""])),
      },
      submit,
    };
  }

  function validateStep1() {
    if (!shipTypeId) return dict.needShipType;
    if (!values.navigationArea || !values.vesselName || !values.classSociety || !values.buildPlace || !values.buildYear || !values.flag) {
      return dict.needRequired;
    }
    if (!values.priceAmount || !values.loa || !values.beam || !values.depth || !values.draft || !values.dwt) return dict.needRequired;
    if (!values.mainEngineBrand || !values.mainEnginePower || !values.mainEngineCount) return dict.needRequired;
    if (!certFiles.registry) return dict.needClassCert;
    if (!photos.length) return dict.photoRequired;
    return "";
  }

  async function save(submit: boolean) {
    setBusy(true);
    setError("");
    try {
      if (initial?.id) {
        await api(`/api/member/listings/${initial.id}`, { method: "PATCH", body: JSON.stringify(payload(submit)) });
      } else {
        await api("/api/member/listings", { method: "POST", body: JSON.stringify(payload(submit)) });
      }
      router.push("/member/listings");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  const certLabels: Record<string, string> = {
    registry: dict.surveyCert,
    nationality: dict.nationalityCert,
    ga: dict.gaDrawing,
    equipment: dict.equipmentList,
    ownership: dict.ownershipCert,
  };
  const videoLabels: Record<string, string> = {
    whole: dict.videoWhole,
    appearance: dict.videoAppearance,
    deck: dict.videoDeck,
    accommodation: dict.videoAccommodation,
    engine: dict.videoEngine,
  };

  return (
    <div className="publish-form">
      <p className="crumb">
        <Link href="/">{dict.nav.home}</Link> / <Link href="/sale">{dict.nav.sale}</Link> / {dict.publishSale}
      </p>
      <div className="publish-steps">
        <span className={step === 1 ? "on" : ""}>1. {dict.stepParticulars}</span>
        <span className={step === 2 ? "on" : ""}>2. {dict.stepPublisher}</span>
        <span className={step === 3 ? "on" : ""}>3. {dict.stepConfirm}</span>
      </div>

      {step === 1 ? (
        <>
          <h2>{dict.stepParticulars}</h2>
          <div className="form-grid">
            <label className="field">
              <span><i className="req">*</i>{dict.fields.shipType}</span>
              <div className="code-row">
                <select
                  value={parentId}
                  onChange={(e) => {
                    setParentId(e.target.value);
                    setShipTypeId("");
                  }}
                >
                  <option value="">{dict.pleaseSelect}</option>
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>{group.name}</option>
                  ))}
                </select>
                <select value={shipTypeId} onChange={(e) => setShipTypeId(e.target.value)}>
                  <option value="">{dict.pleaseSelectSubtype}</option>
                  {(parent?.children || []).map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
            </label>
            <label className="field">
              <span><i className="req">*</i>{dict.fields.area}</span>
              <select value={values.navigationArea} onChange={(e) => setValue("navigationArea", e.target.value)}>
                <option value="">{dict.pleaseSelect}</option>
                {AREA_OPTIONS.map((item) => <option key={item.value} value={item.value}>{optionLabel(item, locale)}</option>)}
              </select>
            </label>
            <label className="field"><span><i className="req">*</i>{dict.fields.vesselName}</span><input value={values.vesselName} onChange={(e) => setValue("vesselName", e.target.value)} /></label>
            <label className="field"><span>{dict.fields.imo}</span><input value={values.imo} onChange={(e) => setValue("imo", e.target.value)} /></label>
            <label className="field">
              <span><i className="req">*</i>{dict.fields.classSociety}</span>
              <select value={values.classSociety} onChange={(e) => setValue("classSociety", e.target.value)}>
                <option value="">{dict.pleaseSelect}</option>
                {CLASS_OPTIONS.map((item) => <option key={item.value} value={item.value}>{optionLabel(item, locale)}</option>)}
              </select>
            </label>
            <label className="field">
              <span><i className="req">*</i>{dict.fields.buildPlace}</span>
              <select value={values.buildPlace} onChange={(e) => setValue("buildPlace", e.target.value)}>
                <option value="">{dict.pleaseSelect}</option>
                {PLACE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{optionLabel(item, locale)}</option>)}
              </select>
            </label>
            <label className="field">
              <span><i className="req">*</i>{dict.fields.buildDate}</span>
              <div className="code-row">
                <input value={values.buildYear} placeholder="YYYY" onChange={(e) => setValue("buildYear", e.target.value)} />
                <input value={values.buildMonth} placeholder="MM" onChange={(e) => setValue("buildMonth", e.target.value)} />
              </div>
            </label>
            <label className="field">
              <span><i className="req">*</i>{dict.fields.flag}</span>
              <select value={values.flag} onChange={(e) => setValue("flag", e.target.value)}>
                <option value="">{dict.pleaseSelect}</option>
                {FLAG_OPTIONS.map((item) => <option key={item.value} value={item.value}>{optionLabel(item, locale)}</option>)}
              </select>
            </label>
            <label className="field"><span>{dict.portOfRegistry}</span><input value={values.portOfRegistry} onChange={(e) => setValue("portOfRegistry", e.target.value)} /></label>
            <label className="field">
              <span><i className="req">*</i>{dict.fields.price}</span>
              <div className="code-row">
                <select value={values.priceCurrency} onChange={(e) => setValue("priceCurrency", e.target.value)}>
                  {CURRENCY_OPTIONS.map((item) => <option key={item.value} value={item.value}>{locale === "CN" ? item.zh : item.en}</option>)}
                </select>
                <input value={values.priceAmount} onChange={(e) => setValue("priceAmount", e.target.value)} />
              </div>
            </label>
          </div>

          {shipTypeId ? (
            <div className="form-grid">
              {[
                ["loa", dict.loa, true, "m"],
                ["beam", dict.beam, true, "m"],
                ["depth", dict.depth, true, "m"],
                ["draft", dict.draft, true, "m"],
                ["dwt", dict.fields.dwt, true, "T"],
                ["gt", "GT", false, ""],
                ["nt", "NT", false, ""],
              ].map(([key, label, required, unit]) => (
                <label className="field" key={String(key)}>
                  <span>{required ? <i className="req">*</i> : null}{label}{unit ? ` (${unit})` : ""}</span>
                  <input value={values[String(key)] || ""} onChange={(e) => setValue(String(key), e.target.value)} />
                </label>
              ))}
              {extraFields.map((field) => (
                <label className="field" key={field.key}>
                  <span>{field.required ? <i className="req">*</i> : null}{dict.extraField[field.key as keyof typeof dict.extraField] || field.key}{field.unit ? ` (${field.unit})` : ""}</span>
                  {field.kind === "radio" ? (
                    <div className="radio-row">
                      {(field.options || []).map((option) => (
                        <label key={option.value}>
                          <input type="radio" name={field.key} checked={values[field.key] === option.value} onChange={() => setValue(field.key, option.value)} />
                          {locale === "CN" ? option.zh : option.en}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <input value={values[field.key] || ""} onChange={(e) => setValue(field.key, e.target.value)} />
                  )}
                </label>
              ))}
            </div>
          ) : null}

          <h3>{dict.uploadShipDocs}</h3>
          <div className="publish-tabs">
            <button type="button" className={tab === "certs" ? "on" : ""} onClick={() => setTab("certs")}>{dict.certificates} *</button>
            <button type="button" className={tab === "photos" ? "on" : ""} onClick={() => setTab("photos")}>{dict.photos} *</button>
            <button type="button" className={tab === "videos" ? "on" : ""} onClick={() => setTab("videos")}>{dict.shipVideos}</button>
          </div>
          {tab === "certs" ? (
            <div className="cert-grid">
              {CERT_SLOTS.map((slot) => (
                <FileSlot
                  key={slot.key}
                  dict={dict}
                  label={certLabels[slot.key]}
                  required={slot.required}
                  url={certFiles[slot.key]}
                  kind="doc"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(url) => setCertFiles((prev) => ({ ...prev, [slot.key]: url }))}
                />
              ))}
            </div>
          ) : null}
          {tab === "photos" ? <PhotoUpload dict={dict} label={dict.photos} urls={photos} onChange={setPhotos} /> : null}
          {tab === "videos" ? (
            <div className="cert-grid">
              {VIDEO_SLOTS.map((slot) => (
                <FileSlot
                  key={slot}
                  dict={dict}
                  label={videoLabels[slot]}
                  url={videos[slot]}
                  kind="video"
                  accept="video/mp4"
                  onChange={(url) => setVideos((prev) => ({ ...prev, [slot]: url }))}
                />
              ))}
            </div>
          ) : null}

          <h3>{dict.shipNotes}</h3>
          <div className="radio-block">
            <strong>{dict.underway}</strong>
            <div className="radio-row">
              <label><input type="radio" checked={values.operatingStatus === "YES"} onChange={() => setValue("operatingStatus", "YES")} />{dict.answerYes}</label>
              <label><input type="radio" checked={values.operatingStatus === "NO"} onChange={() => setValue("operatingStatus", "NO")} />{dict.answerNo}</label>
            </div>
          </div>
          <div className="radio-block">
            <strong>{dict.maintenance}</strong>
            <div className="radio-row">
              <label><input type="radio" checked={values.maintenance === "FAIR"} onChange={() => setValue("maintenance", "FAIR")} />{dict.conditionFair}</label>
              <label><input type="radio" checked={values.maintenance === "GOOD"} onChange={() => setValue("maintenance", "GOOD")} />{dict.conditionGood}</label>
              <label><input type="radio" checked={values.maintenance === "EXCELLENT"} onChange={() => setValue("maintenance", "EXCELLENT")} />{dict.conditionExcellent}</label>
            </div>
          </div>
          <div className="radio-block">
            <strong>{dict.lastSurvey}</strong>
            <div className="radio-row">
              <label><input type="radio" checked={values.surveyNote === "3M"} onChange={() => setValue("surveyNote", "3M")} />{dict.survey3m}</label>
              <label><input type="radio" checked={values.surveyNote === "6M"} onChange={() => setValue("surveyNote", "6M")} />{dict.survey6m}</label>
              <label><input type="radio" checked={values.surveyNote === "1Y"} onChange={() => setValue("surveyNote", "1Y")} />{dict.survey1y}</label>
            </div>
          </div>
          <div className="field"><span>{dict.fields.remarks}</span><textarea value={values.remarks} onChange={(e) => setValue("remarks", e.target.value)} /></div>
          {error ? <div className="notice error">{error}</div> : null}
          <div className="auth-actions">
            <button type="button" className="secondary" disabled={busy} onClick={() => void save(false)}>{dict.saveDraft}</button>
            <button
              type="button"
              onClick={() => {
                const message = validateStep1();
                if (message) setError(message);
                else {
                  setError("");
                  setStep(2);
                }
              }}
            >
              {dict.nextStep}
            </button>
          </div>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <h2>{dict.stepPublisher}</h2>
          <div className="form-grid">
            <label className="field"><span><i className="req">*</i>{dict.fields.contactName}</span><input value={values.contactName} onChange={(e) => setValue("contactName", e.target.value)} /></label>
            <label className="field"><span><i className="req">*</i>{dict.fields.contactPhone}</span><input value={values.contactPhone} onChange={(e) => setValue("contactPhone", e.target.value)} /></label>
            <label className="field"><span>{dict.fields.contactEmail}</span><input value={values.contactEmail} onChange={(e) => setValue("contactEmail", e.target.value)} /></label>
            <label className="field">
              <span>{dict.chooseIdentity}</span>
              <select value={values.publisherRole} onChange={(e) => setValue("publisherRole", e.target.value)}>
                {PUBLISH_ROLES.map((role) => (
                  <option key={role.value} value={role.value}>{locale === "CN" ? role.zh : role.en}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="agree-row">
            <input type="checkbox" checked={values.agree === "1"} onChange={(e) => setValue("agree", e.target.checked ? "1" : "")} />
            {dict.agreeTerms} <Link href="/pages/terms">{dict.terms}</Link>
          </label>
          {error ? <div className="notice error">{error}</div> : null}
          <div className="auth-actions">
            <button type="button" className="secondary" onClick={() => setStep(1)}>{dict.prevStep}</button>
            <button
              type="button"
              onClick={() => {
                if (!values.contactName || !values.contactPhone) setError(dict.needRequired);
                else if (values.agree !== "1") setError(dict.needAgree);
                else {
                  setError("");
                  setStep(3);
                }
              }}
            >
              {dict.nextStep}
            </button>
          </div>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <h2>{dict.stepConfirm}</h2>
          <p className="muted">{dict.confirmLead}</p>
          <table className="spec-table">
            <tbody>
              {[
                [dict.fields.shipType, `${parent?.name || ""} / ${child?.name || ""}`],
                [dict.fields.vesselName, values.vesselName],
                [dict.fields.imo, values.imo || "-"],
                [dict.fields.classSociety, values.classSociety],
                [dict.fields.flag, values.flag],
                [dict.fields.buildPlace, values.buildPlace],
                [dict.fields.buildDate, `${values.buildYear}${values.buildMonth ? `.${values.buildMonth}` : ""}`],
                [dict.fields.area, values.navigationArea],
                [dict.portOfRegistry, values.portOfRegistry || "-"],
                [dict.fields.price, `${values.priceAmount} ${values.priceCurrency}`],
                [dict.fields.dwt, values.dwt],
                ["LOA / Beam / Depth / Draft", `${values.loa} / ${values.beam} / ${values.depth} / ${values.draft}`],
                [dict.photos, String(photos.length)],
                [dict.certificates, certFiles.registry ? dict.yes : dict.no],
                [dict.fields.contactName, values.contactName],
                [dict.fields.contactPhone, values.contactPhone],
              ].map(([label, value]) => (
                <tr key={String(label)}><th>{label}</th><td>{value}</td></tr>
              ))}
            </tbody>
          </table>
          {error ? <div className="notice error">{error}</div> : null}
          <div className="auth-actions">
            <button type="button" className="secondary" onClick={() => setStep(2)}>{dict.prevStep}</button>
            <button type="button" disabled={busy} onClick={() => void save(true)}>{dict.submitReview}</button>
          </div>
        </>
      ) : null}
    </div>
  );
}
