"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Row = {
  id: string;
  code: string;
  shipName: string;
  shipType: string;
  priceAmount: number | null;
  buyerCountry: string;
  sellerCountry: string;
  dwt: number | null;
  dealDate: string;
  scope: string;
};

export default function Page() {
  const [rows, setRows] = useState<Row[]>([]);
  async function load() {
    setRows(await api<Row[]>("/api/admin/deals"));
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <>
      <div className="panel">
        <form
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            await api("/api/admin/deals", {
              method: "POST",
              body: JSON.stringify({
                shipName: form.get("shipName"),
                shipType: form.get("shipType"),
                buyerCountry: form.get("buyerCountry"),
                sellerCountry: form.get("sellerCountry"),
                priceAmount: form.get("priceAmount"),
                dwt: form.get("dwt"),
                scope: form.get("scope"),
              }),
            });
            await load();
          }}
        >
          <input name="shipName" placeholder="船名" required />
          <input name="shipType" placeholder="船型" required />
          <input name="buyerCountry" placeholder="买方" />
          <input name="sellerCountry" placeholder="卖方" />
          <input name="priceAmount" placeholder="成交价" />
          <input name="dwt" placeholder="DWT" />
          <select name="scope"><option value="INTERNATIONAL">国际</option><option value="DOMESTIC">国内</option></select>
          <button>录入成交</button>
        </form>
      </div>
      <div className="panel tablewrap">
        <table>
          <thead>
            <tr>
              <th>编号</th>
              <th>船名</th>
              <th>船型</th>
              <th>载重吨</th>
              <th>买方</th>
              <th>卖方</th>
              <th>价格</th>
              <th>范围</th>
              <th>成交日期</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td>{row.shipName}</td>
                <td>{row.shipType}</td>
                <td>{row.dwt ?? "-"}</td>
                <td>{row.buyerCountry || "-"}</td>
                <td>{row.sellerCountry || "-"}</td>
                <td>{row.priceAmount ?? "-"}</td>
                <td>{row.scope === "DOMESTIC" ? "国内" : "国际"}</td>
                <td>{String(row.dealDate).slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
