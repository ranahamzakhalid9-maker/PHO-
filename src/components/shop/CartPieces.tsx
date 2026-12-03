"use client";
import { useState } from "react";
import { Minus, Plus, Tag, Check, X } from "lucide-react";
import { useCart } from "@/store/cart";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

export function QtyStepper({ value, onChange, size = "md", label = "Quantity" }: { value: number; onChange: (n: number) => void; size?: "sm" | "md"; label?: string }) {
  const s = size === "sm" ? "h-9 w-9" : "h-12 w-12";
  return (
    <div className={cn("inline-flex items-center rounded-full border border-forest-900/15 bg-white", size === "sm" ? "text-sm" : "")} role="group" aria-label={label}>
      <button type="button" className={cn(s, "grid place-items-center rounded-full hover:bg-forest-900/5 disabled:opacity-30")} onClick={() => onChange(value - 1)} aria-label="Decrease quantity" disabled={value <= 1 && size === "md"}>
        <Minus className="size-3.5" />
      </button>
      <span className="min-w-7 text-center font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={cn(s, "grid place-items-center rounded-full hover:bg-forest-900/5 disabled:opacity-30")} onClick={() => onChange(value + 1)} aria-label="Increase quantity" disabled={value >= 99}>
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CouponForm({ compact = false }: { compact?: boolean }) {
  const { coupons } = useStore();
  const coupon = useCart((s) => s.coupon);
  const apply = useCart((s) => s.applyCoupon);
  const remove = useCart((s) => s.removeCoupon);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");

  if (coupon)
    return (
      <div className="flex items-center justify-between rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 font-semibold text-forest-700"><Check className="size-4" /> Coupon “{coupon}” applied</span>
        <button type="button" onClick={remove} className="flex items-center gap-1 text-xs font-bold text-destructive hover:underline"><X className="size-3.5" />Remove</button>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setErr("");
        const c = code.trim().toUpperCase();
        if (!c) return setErr("Please enter a coupon code.");
        const found = coupons.find((x) => x.code.toUpperCase() === c && x.active);
        if (!found) return setErr("This coupon code isn't valid.");
        apply(found.code, found.percent);
        setCode("");
      }}
    >
      <label htmlFor={compact ? "coupon-c" : "coupon"} className="label">Have a coupon code?</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input id={compact ? "coupon-c" : "coupon"} value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. WELCOME10" className="field pl-10 uppercase" autoComplete="off" />
        </div>
        <button type="submit" className="btn btn-primary px-5 py-0">Apply</button>
      </div>
      {err && <p className="mt-2 text-xs font-semibold text-destructive" role="alert">{err}</p>}
    </form>
  );
}
