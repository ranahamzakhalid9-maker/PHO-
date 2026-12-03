"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

export default function TrackPage() {
  const router = useRouter();
  const [id, setId] = useState("");
  const [err, setErr] = useState("");
  return (
    <>
      <PageHeader eyebrow="Order Tracking" title="Track your harvest" intro="Enter the order ID from your confirmation (e.g. PHO-2026-XXXXXXXX) to see its live status." crumbs={[{ label: "Track Order" }]} />
      <div className="container-x py-16">
        <form
          className="card mx-auto flex max-w-xl flex-col gap-3 p-6 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = id.trim().replace(/^#/, "").toUpperCase();
            if (!/^PHO-\d{4}-[A-Z0-9]{4,12}$/.test(clean)) return setErr("Please enter a valid order ID, e.g. PHO-2026-7K3QX9MD.");
            router.push(`/order/${clean}`);
          }}
        >
          <label htmlFor="oid" className="sr-only">Order ID</label>
          <input id="oid" value={id} onChange={(e) => { setId(e.target.value); setErr(""); }} placeholder="PHO-2026-XXXXXXXX" className="field flex-1 font-mono uppercase" aria-invalid={!!err} aria-describedby={err ? "oid-err" : undefined} />
          <button className="btn btn-primary"><Search className="size-4" />Track</button>
        </form>
        {err && <p id="oid-err" className="mt-3 text-center text-sm font-semibold text-destructive">{err}</p>}
        <p className="mt-6 text-center text-sm text-muted">Signed in? Your full order history is in <a href="/account" className="font-bold text-forest-700 underline">My Account</a>.</p>
      </div>
    </>
  );
}
