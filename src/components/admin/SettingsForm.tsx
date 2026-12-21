"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export function SettingsForm({
  settingKey,
  fields,
}: {
  settingKey: string;
  fields: Array<{ key: string; label: string; type?: "text" | "checkbox" }>;
}) {
  const [value, setValue] = useState<Record<string, string | boolean>>({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    api<Record<string, string | boolean>>(`/api/admin/settings?key=${settingKey}`).then(setValue);
  }, [settingKey]);

  return (
    <div className="panel">
      {fields.map((field) => (
        <div className="field" key={field.key}>
          {field.type === "checkbox" ? (
            <label>
              <input
                type="checkbox"
                checked={Boolean(value[field.key])}
                onChange={(e) => setValue((prev) => ({ ...prev, [field.key]: e.target.checked }))}
                style={{ width: "auto", marginRight: 8 }}
              />
              {field.label}
            </label>
          ) : (
            <>
              <label>{field.label}</label>
              <input
                value={String(value[field.key] ?? "")}
                onChange={(e) => setValue((prev) => ({ ...prev, [field.key]: e.target.value }))}
              />
            </>
          )}
        </div>
      ))}
      {message ? <div className="notice ok">{message}</div> : null}
      <button
        onClick={async () => {
          await api("/api/admin/settings", {
            method: "PUT",
            body: JSON.stringify({ key: settingKey, value }),
          });
          setMessage("已保存");
        }}
      >
        保存配置
      </button>
    </div>
  );
}
