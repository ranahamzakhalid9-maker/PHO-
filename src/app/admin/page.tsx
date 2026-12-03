"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query, updateDoc, doc, deleteDoc } from "firebase/firestore";
import { AlertTriangle, BarChart3, Boxes, Database, FileText, Inbox, Loader2, LogOut, Package, Pencil, Plus, Search, ShieldAlert, Tag, Trash2, Users, LayoutGrid, Store, Sheet } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductEditor, blankProduct } from "@/components/admin/ProductEditor";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { Records } from "@/components/admin/Records";
import { cn, rs } from "@/lib/utils";
import { waLink } from "@/lib/whatsapp";
import type { Category, Coupon, OrderDoc, Product, SiteContent } from "@/lib/types";

type Tab = "overview" | "records" | "orders" | "products" | "categories" | "offers" | "customers" | "inbox" | "content" | "setup";
const TABS: { k: Tab; l: string; I: typeof Package }[] = [
  { k: "overview", l: "Overview", I: BarChart3 },
  { k: "records", l: "Records (Sheet)", I: Sheet },
  { k: "orders", l: "Website orders", I: Package },
  { k: "products", l: "Products", I: Boxes },
  { k: "categories", l: "Categories", I: LayoutGrid },
  { k: "offers", l: "Offers", I: Tag },
  { k: "customers", l: "Customers", I: Users },
  { k: "inbox", l: "Inbox", I: Inbox },
  { k: "content", l: "Website content", I: FileText },
  { k: "setup", l: "Data setup", I: Database },
];
const STATUSES = ["pending", "confirmed", "processing", "dispatched", "delivered", "cancelled"];

type O = OrderDoc & { _id: string };

function useCollection<T>(name: string, order?: string) {
  const [rows, setRows] = useState<(T & { _id: string })[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let unsub = () => {};
    (async () => {
      const { db } = await import("@/lib/firebase");
      const q = order ? query(collection(db(), name), orderBy(order, "desc")) : collection(db(), name);
      unsub = onSnapshot(q, (s) => setRows(s.docs.map((d) => ({ ...(d.data() as T), _id: d.id }))), (e) => { setError(e.message); setRows([]); });
    })();
    return () => unsub();
  }, [name, order]);
  return { rows, error };
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-forest-900/20 p-10 text-center text-sm text-muted">{children}</div>;
}
function ErrBox({ e }: { e: string | null }) {
  if (!e) return null;
  return <p className="mb-4 flex gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"><AlertTriangle className="size-4 shrink-0" />{e.includes("permission") ? "Permission denied — check that your account is in the `admins` collection and the security rules are deployed." : e}</p>;
}

function Orders() {
  const { rows, error } = useCollection<OrderDoc>("orders", "createdAt");
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const list = (rows ?? []).filter((o) => (f === "all" || String(o.status).toLowerCase() === f) && (!q || JSON.stringify([o.orderId, o.customer?.fullName, o.customer?.phone]).toLowerCase().includes(q.toLowerCase())));
  const update = async (o: O, status: string) => {
    setBusy(o._id);
    const { setOrderStatus } = await import("@/lib/orders");
    try { await setOrderStatus(o._id, status); } finally { setBusy(null); }
  };
  const pay = async (o: O, s: string) => {
    const { setPaymentStatus } = await import("@/lib/orders");
    await setPaymentStatus(o._id, s);
  };
  return (
    <div>
      <ErrBox e={error} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><input className="field pl-9" placeholder="Search order ID, name, phone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="field w-auto" value={f} onChange={(e) => setF(e.target.value)} aria-label="Filter by status"><option value="all">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {rows === null ? <Loader2 className="mx-auto size-6 animate-spin" /> : list.length === 0 ? <Empty>No orders found.</Empty> : (
        <div className="space-y-3">
          {list.map((o) => (
            <details key={o._id} className="card group p-4">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3">
                <b className="font-mono text-sm">{o.orderId ?? o._id}</b>
                <span className="text-sm">{o.customer?.fullName}</span>
                <span className="text-xs text-muted">{o.createdAt ? new Date(o.createdAt).toLocaleString("en-PK") : ""}</span>
                <span className="ml-auto font-bold">{rs(o.total ?? 0)}</span>
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold capitalize", String(o.status).includes("cancel") ? "bg-destructive/10 text-destructive" : String(o.status).includes("deliver") ? "bg-sage-200 text-forest-800" : "bg-gold-300/50")}>{String(o.status)}</span>
              </summary>
              <div className="mt-4 grid gap-4 border-t border-forest-900/10 pt-4 text-sm md:grid-cols-3">
                <div><p className="label">Customer</p><p>{o.customer?.fullName}<br /><a className="underline" href={`tel:${o.customer?.phone}`}>{o.customer?.phone}</a><br />{o.customer?.email}<br />{o.customer?.address}, {o.customer?.city}</p></div>
                <div><p className="label">Items</p><ul>{o.items?.map((it, i) => <li key={i}>{it.quantity} × {it.name} — {rs(it.price * it.quantity)}</li>)}</ul>
                  <p className="mt-2 text-xs text-muted">Subtotal {rs(o.subtotal ?? 0)} · Delivery {rs(o.deliveryPrice ?? 0)} ({o.deliveryMethod}) · Discount {rs(o.discountAmount ?? 0)}{o.couponCode ? ` (${o.couponCode})` : ""}</p></div>
                <div className="space-y-2">
                  <p className="label">Status</p>
                  <select className="field py-2" value={String(o.status).toLowerCase()} disabled={busy === o._id} onChange={(e) => update(o, e.target.value)} aria-label="Order status">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                  <p className="label">Payment ({o.paymentMethod})</p>
                  <select className="field py-2" value={o.paymentStatus ?? "unpaid"} onChange={(e) => pay(o, e.target.value)} aria-label="Payment status"><option value="unpaid">unpaid</option><option value="awaiting_wallet_payment">awaiting wallet payment</option><option value="paid">paid</option></select>
                  <a className="btn btn-ghost w-full py-2 text-xs text-forest-800" target="_blank" rel="noopener noreferrer" href={waLink(`Assalam-o-Alaikum ${o.customer?.fullName}, your Pure Harvest order ${o.orderId} is now: ${String(o.status).toUpperCase()}.`, (o.customer?.phone ?? "").replace(/^0/, "92").replace(/\D/g, ""))}>Send WhatsApp update</a>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

function Products({ categories }: { categories: Category[] }) {
  const [rows, setRows] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<Product | null>(null);
  useEffect(() => {
    let u = () => {};
    import("@/lib/catalog").then((m) => (u = m.watchAllProductsAdmin(setRows, (e) => { setError(e.message); setRows([]); })));
    return () => u();
  }, []);
  const nextId = String(Math.max(0, ...(rows ?? []).map((p) => Number(p.id) || 0)) + 1);
  const save = async (p: Product) => { const { saveProduct } = await import("@/lib/catalog"); await saveProduct(p); setEdit(null); };
  const del = async (p: Product) => {
    if (!confirm(`Delete "${p.name}" permanently? Consider unticking "Visible in store" instead.`)) return;
    const { deleteProduct } = await import("@/lib/catalog");
    await deleteProduct(p.id);
  };
  const quick = async (p: Product, patch: Partial<Product>) => { const { saveProduct } = await import("@/lib/catalog"); await saveProduct({ ...p, ...patch }); };
  return (
    <div>
      <ErrBox e={error} />
      <div className="mb-4 flex justify-between gap-3">
        <p className="text-sm text-muted">{rows?.length ?? 0} products in Firestore</p>
        <button type="button" className="btn btn-primary py-2.5" disabled={!categories.length} onClick={() => setEdit(blankProduct(nextId, categories[0]))}><Plus className="size-4" />Add product</button>
      </div>
      {rows === null ? <Loader2 className="mx-auto size-6 animate-spin" /> : rows.length === 0 ? <Empty>No products in Firestore yet — the store is showing the original catalog. Use <b>Data setup</b> to import it.</Empty> : (
        <div className="overflow-x-auto rounded-2xl border border-forest-900/10 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-cream-100 text-left text-xs uppercase text-muted"><tr><th className="p-3">Product</th><th className="p-3">Variants / prices</th><th className="p-3">Stock</th><th className="p-3">Visible</th><th className="p-3" /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-t border-forest-900/5">
                  <td className="p-3"><div className="flex items-center gap-3"><span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-cream-100">{p.image && <Image src={p.localThumb ?? p.image} alt="" fill sizes="48px" className="object-cover" />}</span><span><b>{p.name}</b><br /><span className="text-xs text-muted">{p.category}</span></span></div></td>
                  <td className="p-3 text-xs">{p.variants.map((v) => <div key={v.size}>{v.size}: <b>{rs(v.price)}</b> <s className="text-muted">{rs(v.originalPrice)}</s>{v.stock !== undefined && <span className="text-muted"> · {v.stock} left</span>}</div>)}</td>
                  <td className="p-3"><label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-forest-800" checked={p.inStock} onChange={(e) => quick(p, { inStock: e.target.checked })} />{p.inStock ? "In stock" : "Out"}</label></td>
                  <td className="p-3"><input type="checkbox" aria-label="Visible in store" className="accent-forest-800" checked={p.active !== false} onChange={(e) => quick(p, { active: e.target.checked })} /></td>
                  <td className="p-3 text-right"><button type="button" onClick={() => setEdit(p)} className="p-2" aria-label={`Edit ${p.name}`}><Pencil className="size-4" /></button><button type="button" onClick={() => del(p)} className="p-2 text-destructive" aria-label={`Delete ${p.name}`}><Trash2 className="size-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {edit && <ProductEditor key={edit.id} initial={edit} categories={categories} onCancel={() => setEdit(null)} onSave={save} />}
    </div>
  );
}

function Categories() {
  const { rows, error } = useCollection<Category>("storeCategories");
  const [draft, setDraft] = useState<Category>({ slug: "", name: "", label: "", description: "", image: "", order: 99 });
  const save = async (c: Category) => { const { saveCategory } = await import("@/lib/catalog"); await saveCategory(c); };
  return (
    <div className="space-y-4">
      <ErrBox e={error} />
      {(rows ?? []).sort((a, b) => a.order - b.order).map((c) => (
        <form key={c._id} className="card grid gap-3 p-4 md:grid-cols-[120px_1fr_1fr_80px_auto]" onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); await save({ ...c, name: String(fd.get("name")), description: String(fd.get("description")), image: String(fd.get("image")), order: Number(fd.get("order")) }); }}>
          <code className="self-center text-xs">{c.slug}</code>
          <input name="name" defaultValue={c.name} className="field py-2" aria-label="Name" />
          <input name="image" defaultValue={c.image} className="field py-2" aria-label="Image URL" />
          <input name="order" type="number" defaultValue={c.order} className="field py-2" aria-label="Order" />
          <div className="flex gap-2"><button className="btn btn-primary py-2">Save</button><button type="button" onClick={async () => { if (confirm("Delete category? Products keep their category label.")) { const m = await import("@/lib/catalog"); await m.deleteCategory(c.slug); } }} className="p-2 text-destructive" aria-label="Delete"><Trash2 className="size-4" /></button></div>
          <textarea name="description" defaultValue={c.description} className="field py-2 md:col-span-5" rows={2} aria-label="Description" />
        </form>
      ))}
      {rows?.length === 0 && <Empty>No categories in Firestore yet — the store shows the original two. Use Data setup to import them.</Empty>}
      <form className="card grid gap-3 p-4 md:grid-cols-4" onSubmit={async (e) => { e.preventDefault(); if (!draft.slug || !draft.name) return; await save({ ...draft, label: draft.label || draft.name }); setDraft({ slug: "", name: "", label: "", description: "", image: "", order: 99 }); }}>
        <p className="label md:col-span-4">Add category</p>
        <input className="field py-2" placeholder="slug (e.g. pulses)" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} />
        <input className="field py-2" placeholder="Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        <input className="field py-2" placeholder="Image URL" value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} />
        <button className="btn btn-primary py-2"><Plus className="size-4" />Add</button>
      </form>
    </div>
  );
}

function Offers() {
  const { rows, error } = useCollection<Coupon>("storeCoupons");
  const [d, setD] = useState<Coupon>({ code: "", percent: 10, active: true, description: "" });
  const save = async (c: Coupon) => { const { saveCoupon } = await import("@/lib/catalog"); await saveCoupon(c); };
  return (
    <div className="space-y-3">
      <ErrBox e={error} />
      <p className="text-sm text-muted">Coupons apply a percentage discount to the cart subtotal. Security rules cap discounts at 50%.</p>
      {(rows ?? []).map((c) => (
        <div key={c._id} className="card flex flex-wrap items-center gap-4 p-4">
          <b className="font-mono">{c.code}</b><span>{c.percent}% off</span><span className="flex-1 text-sm text-muted">{c.description}</span>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-forest-800" checked={c.active} onChange={(e) => save({ ...c, active: e.target.checked })} />Active</label>
          <button type="button" onClick={async () => { if (confirm(`Delete ${c.code}?`)) { const m = await import("@/lib/catalog"); await m.deleteCoupon(c._id); } }} className="p-2 text-destructive" aria-label="Delete coupon"><Trash2 className="size-4" /></button>
        </div>
      ))}
      {rows?.length === 0 && <Empty>No coupons in Firestore — the store uses the original WELCOME10 / PUREHARVEST codes. Use Data setup to import them.</Empty>}
      <form className="card grid gap-3 p-4 md:grid-cols-[1fr_120px_2fr_auto]" onSubmit={async (e) => { e.preventDefault(); if (!d.code || d.percent <= 0 || d.percent > 50) return; await save(d); setD({ code: "", percent: 10, active: true, description: "" }); }}>
        <input className="field py-2 uppercase" placeholder="CODE" value={d.code} onChange={(e) => setD({ ...d, code: e.target.value.toUpperCase().replace(/\s/g, "") })} aria-label="Code" />
        <input className="field py-2" type="number" min={1} max={50} value={d.percent} onChange={(e) => setD({ ...d, percent: Number(e.target.value) })} aria-label="Percent" />
        <input className="field py-2" placeholder="Description shown to customers" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} aria-label="Description" />
        <button className="btn btn-primary py-2"><Plus className="size-4" />Add offer</button>
      </form>
    </div>
  );
}

function Customers() {
  const users = useCollection<{ email: string; displayName: string; lastLoginAt: string }>("users");
  const orders = useCollection<OrderDoc>("orders");
  const byPhone = useMemo(() => {
    const m = new Map<string, { name: string; phone: string; city: string; count: number; total: number; last: string }>();
    (orders.rows ?? []).forEach((o) => {
      const k = o.customer?.phone ?? "unknown";
      const e = m.get(k) ?? { name: o.customer?.fullName ?? "", phone: k, city: o.customer?.city ?? "", count: 0, total: 0, last: "" };
      e.count++; e.total += o.total ?? 0; if (!e.last || o.createdAt > e.last) e.last = o.createdAt;
      m.set(k, e);
    });
    return [...m.values()].sort((a, b) => b.total - a.total);
  }, [orders.rows]);
  return (
    <div className="space-y-8">
      <ErrBox e={users.error ?? orders.error} />
      <section>
        <h3 className="mb-3 font-display text-2xl">Buyers (from orders)</h3>
        {byPhone.length === 0 ? <Empty>No orders yet.</Empty> : (
          <div className="overflow-x-auto rounded-2xl border border-forest-900/10 bg-white"><table className="w-full text-sm"><thead className="bg-cream-100 text-left text-xs uppercase text-muted"><tr><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">City</th><th className="p-3">Orders</th><th className="p-3">Total</th><th className="p-3">Last order</th></tr></thead>
            <tbody>{byPhone.map((c) => <tr key={c.phone} className="border-t border-forest-900/5"><td className="p-3">{c.name}</td><td className="p-3">{c.phone}</td><td className="p-3">{c.city}</td><td className="p-3">{c.count}</td><td className="p-3 font-bold">{rs(c.total)}</td><td className="p-3 text-xs">{c.last && new Date(c.last).toLocaleDateString("en-PK")}</td></tr>)}</tbody></table></div>
        )}
      </section>
      <section>
        <h3 className="mb-3 font-display text-2xl">Registered accounts</h3>
        {(users.rows ?? []).length === 0 ? <Empty>No registered accounts yet.</Empty> : <ul className="grid gap-2 md:grid-cols-2">{users.rows!.map((u) => <li key={u._id} className="card p-3 text-sm"><b>{u.displayName || "—"}</b> · {u.email}<br /><span className="text-xs text-muted">Last sign-in {u.lastLoginAt && new Date(u.lastLoginAt).toLocaleString("en-PK")}</span></li>)}</ul>}
      </section>
    </div>
  );
}

function InboxTab() {
  const msgs = useCollection<{ name: string; phone: string; email: string; subject: string; message: string; createdAt: string; status: string }>("messages", "createdAt");
  const subs = useCollection<{ email: string; createdAt: string }>("subscribers", "createdAt");
  return (
    <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
      <section><h3 className="mb-3 font-display text-2xl">Contact messages</h3><ErrBox e={msgs.error} />
        {(msgs.rows ?? []).length === 0 ? <Empty>No messages.</Empty> : <ul className="space-y-3">{msgs.rows!.map((m) => (
          <li key={m._id} className={cn("card p-4 text-sm", m.status === "new" && "border-gold-500")}>
            <div className="flex flex-wrap justify-between gap-2"><b>{m.name} · {m.subject}</b><span className="text-xs text-muted">{new Date(m.createdAt).toLocaleString("en-PK")}</span></div>
            <p className="mt-2 whitespace-pre-line">{m.message}</p><p className="mt-2 text-xs text-muted">{m.phone} {m.email}</p>
            <div className="mt-3 flex gap-3 text-xs font-bold">
              {m.status === "new" && <button type="button" onClick={async () => { const { db } = await import("@/lib/firebase"); await updateDoc(doc(db(), "messages", m._id), { status: "read" }); }}>Mark read</button>}
              <button type="button" className="text-destructive" onClick={async () => { if (confirm("Delete message?")) { const { db } = await import("@/lib/firebase"); await deleteDoc(doc(db(), "messages", m._id)); } }}>Delete</button>
            </div>
          </li>))}</ul>}
      </section>
      <section><h3 className="mb-3 font-display text-2xl">Newsletter ({subs.rows?.length ?? 0})</h3><ErrBox e={subs.error} />
        <ul className="card divide-y divide-forest-900/5 text-sm">{(subs.rows ?? []).map((s) => <li key={s._id} className="flex justify-between p-3"><span>{s.email}</span><span className="text-xs text-muted">{new Date(s.createdAt).toLocaleDateString("en-PK")}</span></li>)}</ul>
        {(subs.rows ?? []).length > 0 && <button type="button" className="mt-3 text-sm font-bold text-forest-700" onClick={() => navigator.clipboard.writeText(subs.rows!.map((s) => s.email).join(", "))}>Copy all emails</button>}
      </section>
    </div>
  );
}

function Content() {
  const { content } = useStore();
  const [c, setC] = useState<SiteContent>(content);
  const [state, setState] = useState("");
  useEffect(() => setC(content), [content]);
  return (
    <form className="card max-w-2xl space-y-4 p-6" onSubmit={async (e) => { e.preventDefault(); setState("Saving…"); try { const { saveContent } = await import("@/lib/catalog"); await saveContent(c); setState("Saved ✓ — live on the website."); } catch (er) { setState(`Failed: ${(er as Error).message}`); } }}>
      {(["heroEyebrow", "heroTitle", "heroSubtitle", "announcement"] as const).map((k) => (
        <div key={k}><label className="label" htmlFor={`ct-${k}`}>{k.replace(/([A-Z])/g, " $1")}</label>{k === "heroSubtitle" || k === "announcement" ? <textarea id={`ct-${k}`} rows={3} className="field" value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} /> : <input id={`ct-${k}`} className="field" value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} />}</div>
      ))}
      <div className="flex items-center gap-4"><button className="btn btn-primary">Save content</button><span className="text-sm text-muted" role="status">{state}</span></div>
    </form>
  );
}

function Setup() {
  const [report, setReport] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="card max-w-2xl space-y-4 p-6">
      <h3 className="font-display text-2xl">Import the original catalog into Firestore</h3>
      <p className="text-sm text-muted">The original website keeps its 6 products, 2 categories and coupon codes inside its JavaScript — not in the database. This copies them verbatim into the storefront&apos;s own <code>storeProducts</code>, <code>storeCategories</code>, <code>storeCoupons</code> and <code>storeSettings</code> collections so you can manage them here.</p>
      <ul className="list-disc pl-5 text-sm text-muted"><li>Never overwrites: any collection that already has documents is skipped.</li><li>Does not touch <code>orders</code> or your management app&apos;s <code>products</code> inventory.</li><li>Until this runs, the store keeps showing the original catalog.</li></ul>
      <button type="button" disabled={busy} className="btn btn-primary" onClick={async () => { if (!confirm("Import the original catalog into empty Firestore collections?")) return; setBusy(true); try { const { seedFromLegacy } = await import("@/lib/catalog"); setReport(await seedFromLegacy()); } catch (e) { setReport([`Failed: ${(e as Error).message}`]); } finally { setBusy(false); } }}>{busy && <Loader2 className="size-4 animate-spin" />}Import original catalog</button>
      {report && <ul className="rounded-xl bg-cream-100 p-4 text-sm">{report.map((r) => <li key={r}>• {r}</li>)}</ul>}
    </div>
  );
}

function Overview({ go }: { go: (t: Tab) => void }) {
  const { rows } = useCollection<OrderDoc>("orders", "createdAt");
  const { products, live } = useStore();
  const o = rows ?? [];
  const active = o.filter((x) => !String(x.status).match(/cancel/i));
  const revenue = active.reduce((a, x) => a + (x.total ?? 0), 0);
  const pending = o.filter((x) => String(x.status).toLowerCase() === "pending").length;
  const cards = [
    { l: "Orders", v: o.length, t: "orders" as Tab },
    { l: "Pending", v: pending, t: "orders" as Tab },
    { l: "Order value (excl. cancelled)", v: rs(revenue), t: "orders" as Tab },
    { l: "Products live", v: products.length, t: "products" as Tab },
  ];
  return (
    <div className="space-y-6">
      {!live && <p className="flex gap-2 rounded-xl bg-gold-300/40 p-3 text-sm"><AlertTriangle className="size-4 shrink-0" />The store is showing the built-in original catalog. Import it in <button type="button" className="font-bold underline" onClick={() => go("setup")}>Data setup</button> to manage products here.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => <button type="button" key={c.l} onClick={() => go(c.t)} className="card p-5 text-left hover:shadow"><p className="label">{c.l}</p><p className="font-display text-4xl">{rows === null ? "…" : c.v}</p></button>)}
      </div>
      <div className="card p-5"><p className="label">Latest orders</p>{o.slice(0, 6).map((x) => <p key={x._id} className="flex justify-between border-t border-forest-900/5 py-2 text-sm"><span className="font-mono">{x.orderId}</span><span>{x.customer?.fullName}</span><span className="capitalize">{String(x.status)}</span><b>{rs(x.total ?? 0)}</b></p>)}{o.length === 0 && <p className="text-sm text-muted">No orders yet.</p>}</div>
    </div>
  );
}

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const { categories } = useStore();
  const [tab, setTab] = useState<Tab>("overview");

  if (loading) return <div className="grid min-h-screen place-items-center"><Loader2 className="size-8 animate-spin text-forest-700" /></div>;
  if (!user || !isAdmin)
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div className="max-w-md">
          <ShieldAlert className="mx-auto size-12 text-forest-700" />
          <h1 className="mt-4 font-display text-4xl">Admins only</h1>
          <p className="mt-3 text-sm text-muted">{user ? <>Signed in as {user.email}, but this account is not an administrator. An owner must add a document with ID <code className="rounded bg-cream-100 px-1">{user.uid}</code> to the <code>admins</code> collection in the Firebase console.</> : "Sign in with your administrator account."}</p>
          {user ? <Link href="/" className="btn btn-primary mt-6">Back to store</Link> : <AdminLogin />}
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-cream-100 md:grid md:grid-cols-[250px_1fr]">
      <aside className="bg-forest-950 p-4 text-cream-50 md:sticky md:top-0 md:h-screen">
        <p className="px-3 py-4 font-display text-2xl">Pure Harvest <span className="block text-xs font-sans font-bold uppercase tracking-widest text-gold-300">Admin</span></p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label="Admin sections">
          {TABS.map(({ k, l, I }) => (
            <button key={k} type="button" onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined} className={cn("flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold", tab === k ? "bg-gold-400 text-forest-950" : "text-cream-50/75 hover:bg-white/5")}><I className="size-4" />{l}</button>
          ))}
        </nav>
        <div className="mt-6 hidden space-y-2 border-t border-white/10 pt-4 text-sm md:block">
          <Link href="/" className="flex items-center gap-2 px-3 py-2 text-cream-50/75 hover:text-cream-50"><Store className="size-4" />View store</Link>
          <button type="button" onClick={async () => { const [{ signOut }, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase")]); await signOut(auth()); }} className="flex items-center gap-2 px-3 py-2 text-cream-50/75 hover:text-cream-50"><LogOut className="size-4" />Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-10">
        <h1 className="mb-6 font-display text-4xl">{TABS.find((t) => t.k === tab)?.l}</h1>
        {tab === "overview" && <Overview go={setTab} />}
        {tab === "records" && <Records />}
        {tab === "orders" && <Orders />}
        {tab === "products" && <Products categories={categories} />}
        {tab === "categories" && <Categories />}
        {tab === "offers" && <Offers />}
        {tab === "customers" && <Customers />}
        {tab === "inbox" && <InboxTab />}
        {tab === "content" && <Content />}
        {tab === "setup" && <Setup />}
      </main>
    </div>
  );
}
