"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

export function AuctionActions({
  dict,
  code,
  loggedIn,
  applicationStatus,
}: {
  dict: Dictionary;
  code: string;
  loggedIn: boolean;
  applicationStatus?: string | null;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const canBid = applicationStatus === "DEPOSIT_CONFIRMED";
  if (!loggedIn) {
    return (
      <p className="muted">
        {dict.loginRequired} <Link href="/login">{dict.nav.login}</Link>
      </p>
    );
  }
  return (
    <div>
      <button
        onClick={async () => {
          setError("");
          try {
            await api(`/api/member/auctions/${code}/apply`, { method: "POST" });
            setMessage(dict.auctionApplied);
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Failed");
          }
        }}
      >
        {dict.applyBid}
      </button>
      {applicationStatus && !canBid ? <p className="muted">{dict.depositPending}</p> : null}
      <div className="field">
        <label>{dict.bidNow}</label>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} disabled={!canBid} />
      </div>
      <button
        disabled={!canBid}
        onClick={async () => {
          setError("");
          try {
            await api(`/api/member/auctions/${code}/bid`, {
              method: "POST",
              body: JSON.stringify({ amount: Number(amount) }),
            });
            setMessage(dict.bidAccepted);
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Failed");
          }
        }}
      >
        {dict.bidNow}
      </button>
      {error ? <div className="notice error">{error}</div> : null}
      {message ? <div className="notice ok">{message}</div> : null}
    </div>
  );
}
