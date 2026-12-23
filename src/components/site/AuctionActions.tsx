"use client";

import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function AuctionActions({
  dict,
  code,
  loggedIn,
}: {
  dict: Dictionary;
  code: string;
  loggedIn: boolean;
}) {
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  if (!loggedIn) return <p className="muted">{dict.loginRequired}</p>;
  return (
    <div>
      <button
        onClick={async () => {
          try {
            await api(`/api/member/auctions/${code}/apply`, { method: "POST" });
            setMessage("Application submitted");
          } catch (err) {
            setMessage(err instanceof Error ? err.message : "Failed");
          }
        }}
      >
        {dict.applyBid}
      </button>
      <div className="field">
        <label>{dict.bidNow}</label>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>
      <button
        onClick={async () => {
          try {
            await api(`/api/member/auctions/${code}/bid`, {
              method: "POST",
              body: JSON.stringify({ amount: Number(amount) }),
            });
            setMessage("Bid accepted");
          } catch (err) {
            setMessage(err instanceof Error ? err.message : "Failed");
          }
        }}
      >
        {dict.bidNow}
      </button>
      {message ? <div className="notice">{message}</div> : null}
    </div>
  );
}
