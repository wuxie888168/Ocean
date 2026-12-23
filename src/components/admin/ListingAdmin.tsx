"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Row = {
  id: string;
  code: string;
  title: string;
  status: string;
  kind: string;
  dwt: number | null;
  shipType: { nameZh: string };
};

export function ListingAdmin({ kind }: { kind?: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [types, setTypes] = useState<Array<{ id: string; nameZh: string; parentId: string | null }>>([]);
  const [error, setError] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (kind) params.set("kind", kind);
    setRows(await api<Row[]>(`/api/admin/listings?${params.toString()}`));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
    api<Array<{ id: string; nameZh: string; parentId: string | null }>>("/api/admin/ship-types").then(setTypes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  return (
    <>
      <div className="panel">
        <h2>录入船源</h2>
        <form
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            await api("/api/admin/listings", {
              method: "POST",
              body: JSON.stringify({
                kind: kind || "SECOND_HAND",
                title: form.get("title"),
                shipTypeId: form.get("shipTypeId"),
                classSociety: form.get("classSociety"),
                flag: form.get("flag"),
                buildPlace: form.get("buildPlace"),
                buildYear: form.get("buildYear"),
                dwt: form.get("dwt"),
                loa: form.get("loa"),
                beam: form.get("beam"),
                depth: form.get("depth"),
                priceAmount: form.get("priceAmount"),
                vesselName: form.get("vesselName"),
                remarks: form.get("remarks") || "Admin listing",
                status: "PUBLISHED",
              }),
            });
            await load();
          }}
        >
          <input name="title" placeholder="标题" required />
          <select name="shipTypeId" required>
            {types.filter((type) => type.parentId).map((type) => (
              <option key={type.id} value={type.id}>
                {type.nameZh}
              </option>
            ))}
          </select>
          <input name="classSociety" placeholder="船级" />
          <input name="flag" placeholder="船旗" />
          <input name="buildPlace" placeholder="建造地" />
          <input name="buildYear" placeholder="建造年份" />
          <input name="dwt" placeholder="载重吨" />
          <input name="loa" placeholder="总长" />
          <input name="beam" placeholder="型宽" />
          <input name="depth" placeholder="型深" />
          <input name="priceAmount" placeholder="售价" />
          <input name="vesselName" placeholder="船名" />
          <button>发布</button>
        </form>
      </div>
      {error ? <div className="notice error">{error}</div> : null}
      <div className="panel tablewrap">
        <table>
          <thead>
            <tr>
              <th>编号</th>
              <th>标题</th>
              <th>船型</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td>{row.title}</td>
                <td>{row.shipType.nameZh}</td>
                <td>{row.status}</td>
                <td className="actions">
                  {["PUBLISHED", "REJECTED", "SOLD", "DISABLED"].map((status) => (
                    <button
                      key={status}
                      className="small"
                      onClick={async () => {
                        await api(`/api/admin/listings/${row.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ status, rejectReason: status === "REJECTED" ? "资料不完整" : "" }),
                        });
                        await load();
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
