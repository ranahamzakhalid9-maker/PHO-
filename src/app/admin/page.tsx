"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query, updateDoc, doc, deleteDoc } from "firebase/firestore";
import { AlertTriangle, BarChart3, Boxes, FileText, Inbox, Loader2, LogOut, Package, Pencil, Plus, Search, ShieldAlert, Tag, Trash2, Users, LayoutGrid, Store, Sheet, BellRing } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductEditor, blankProduct } from "@/components/admin/ProductEditor";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { Records } from "@/components/admin/Records";
import { OrdersBoard, useOrders } from "@/components/admin/OrdersBoard";
import { cn, rs } from "@/lib/utils";
import type { Category, Coupon, Product, SiteContent } from "@/lib/types";

type Tab = "orders" | "overview" | "records" | "products" | "categories" | "offers" | "customers" | "inbox" | "content";
const TABS: { k: Tab; l: string; I: typeof Package }[] = [
  { k: "orders", l: "Today's Orders", I: BellRing },
  { k: "overview", l: "Overview", I: BarChart3 },
  { k: "records", l: "Sales & Records", I: Sheet },
  { k: "products", l: "Products", I: Boxes },
  { k: "categories", l: "Categories", I: LayoutGrid },
  { k: "offers", l: "Offers", I: Tag },
  { k: "customers", l: "Customers", I: Users },
  { k: "inbox", l: "Inbox", I: Inbox },
  { k: "content", l: "Website content", I: FileText },
];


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

type SalesData = { columns: string[]; rows: { v: string[]; ref?: string }[] } | null;
/** Live Sales sheet (records/sales), the single order register. */
function useSales(): { data: SalesData; error: string | null } {
  const [data, setData] = useState<SalesData>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let u1 = () => {}, u2 = () => {};
    let columns: string[] = [];
    let rows: { v: string[]; ref?: string }[] | null = null;
    (async () => {
      const [{ db }, fs] = await Promise.all([import("@/lib/firebase"), import("firebase/firestore")]);
      u1 = fs.onSnapshot(fs.doc(db(), "records", "sales"), (d) => { columns = (d.data()?.columns as string[]) ?? []; if (!d.exists()) setData({ columns: [], rows: [] }); else if (rows) setData({ columns, rows }); }, (e) => setError(e.message));
      u2 = fs.onSnapshot(fs.collection(db(), "records", "sales", "rows"), (s) => { rows = s.docs.map((d) => d.data() as { i: number; v: string[]; ref?: string }).sort((a, b) => (a as { i: number }).i - (b as { i: number }).i); if (columns.length) setData({ columns, rows }); }, (e) => setError(e.message));
    })();
    return () => { u1(); u2(); };
  }, []);
  return { data, error };
}
const numOf = (s?: string) => Number(String(s ?? "").replace(/[^0-9.\-]/g, "")) || 0;
const salesCols = (columns: string[]) => {
  const c = (re: RegExp) => columns.findIndex((x) => re.test(x));
  return { id: c(/^order id/i), code: c(/customer code/i), date: c(/^date/i), name: c(/customer name/i), phone: c(/phone/i), addr: c(/address/i), product: c(/^product/i), value: c(/sales value/i), status: c(/delivery status/i) };
};

function Customers() {
  const { data, error } = useSales();
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    if (!data) return null;
    const C = salesCols(data.columns);
    const m = new Map<string, { code: string; name: string; phone: string; addr: string; orders: Set<string>; total: number; last: string; web: boolean }>();
    data.rows.forEach((r) => {
      const v = r.v;
      const key = v[C.code] || v[C.phone] || v[C.name];
      if (!key) return;
      const e = m.get(key) ?? { code: v[C.code] ?? "", name: v[C.name] ?? "", phone: v[C.phone] ?? "", addr: v[C.addr] ?? "", orders: new Set<string>(), total: 0, last: "", web: false };
      if (v[C.id]) e.orders.add(v[C.id]);
      e.total += numOf(v[C.value]);
      if (v[C.date]) { const t = new Date(v[C.date]).getTime(); if (!e.last || t > new Date(e.last).getTime()) e.last = v[C.date]; }
      if (!e.phone && v[C.phone]) e.phone = v[C.phone];
      if (!e.addr && v[C.addr]) e.addr = v[C.addr];
      if (r.ref) e.web = true;
      m.set(key, e);
    });
    return [...m.values()].sort((a, b) => b.total - a.total);
  }, [data]);
  const shown = (list ?? []).filter((c) => !q || `${c.code} ${c.name} ${c.phone} ${c.addr}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <ErrBox e={error} />
      {list === null ? <Loader2 className="mx-auto size-6 animate-spin" /> : list.length === 0 ? <Empty>No customers yet. Import your Google Sheet in <b>Records (Sheet)</b>.</Empty> : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><input className="field py-2 pl-9" placeholder="Search name, phone, address, code" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <span className="text-sm text-muted">{shown.length} customers · from the Sales sheet (website orders included)</span>
          </div>
          <div className="max-h-[70vh] overflow-auto rounded-2xl border border-forest-900/10 bg-white" data-lenis-prevent>
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-cream-100 text-left text-xs uppercase text-muted"><tr><th className="p-3">Code</th><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">Address</th><th className="p-3">Orders</th><th className="p-3">Total</th><th className="p-3">Last order</th></tr></thead>
              <tbody>{shown.map((c) => (
                <tr key={c.code + c.phone + c.name} className="border-t border-forest-900/5">
                  <td className="p-3 font-mono text-xs">{c.code}</td>
                  <td className="p-3 font-semibold">{c.name}{c.web && <span className="ml-2 rounded-full bg-gold-300/60 px-2 py-0.5 text-[10px] font-bold">WEB</span>}</td>
                  <td className="p-3">{c.phone && <a className="underline" href={`https://wa.me/${c.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{c.phone}</a>}</td>
                  <td className="max-w-[280px] p-3 text-xs">{c.addr}</td>
                  <td className="p-3">{c.orders.size}</td>
                  <td className="p-3 font-bold">{rs(c.total)}</td>
                  <td className="p-3 text-xs">{c.last}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </>
      )}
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
      <div><label className="label" htmlFor="ct-video">Our Story video (YouTube link)</label><input id="ct-video" className="field" placeholder="https://www.youtube.com/watch?v=…" value={c.storyVideo ?? ""} onChange={(e) => setC({ ...c, storyVideo: e.target.value.trim() })} /><p className="mt-1 text-xs text-muted">Shown on the Our Story page. Leave empty to hide.</p></div>
      <div className="flex items-center gap-4"><button className="btn btn-primary">Save content</button><span className="text-sm text-muted" role="status">{state}</span></div>
    </form>
  );
}

function Overview({ go }: { go: (t: Tab) => void }) {
  const { data, error } = useSales();
  const { products } = useStore();
  const stats = useMemo(() => {
    if (!data) return null;
    const C = salesCols(data.columns);
    const orders = new Map<string, { id: string; name: string; date: string; status: string; value: number; web: boolean; i: number }>();
    data.rows.forEach((r, i) => {
      const id = r.v[C.id]; if (!id) return;
      const e = orders.get(id) ?? { id, name: r.v[C.name] ?? "", date: r.v[C.date] ?? "", status: r.v[C.status] ?? "", value: 0, web: !!r.ref, i };
      e.value += numOf(r.v[C.value]); e.i = Math.max(e.i, i);
      orders.set(id, e);
    });
    const all = [...orders.values()];
    const now = new Date();
    const thisMonth = all.filter((o) => { const d = new Date(o.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    return {
      count: all.length,
      revenue: all.filter((o) => !/cancel/i.test(o.status)).reduce((a, o) => a + o.value, 0),
      month: thisMonth.reduce((a, o) => a + o.value, 0),
      open: all.filter((o) => o.status && !/deliver|cancel/i.test(o.status)),
      latest: all.sort((a, b) => b.i - a.i).slice(0, 8),
    };
  }, [data]);
  const cards = stats ? [
    { l: "Total orders", v: stats.count.toLocaleString("en-PK"), t: "records" as Tab },
    { l: "Not yet delivered", v: stats.open.length, t: "records" as Tab },
    { l: "Total sales (excl. cancelled)", v: rs(Math.round(stats.revenue)), t: "records" as Tab },
    { l: "Products on website", v: products.length, t: "products" as Tab },
  ] : [];
  return (
    <div className="space-y-6">
      <ErrBox e={error} />
      {!stats ? <Loader2 className="mx-auto size-6 animate-spin" /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => <button type="button" key={c.l} onClick={() => go(c.t)} className="card p-5 text-left hover:shadow"><p className="label">{c.l}</p><p className="font-display text-3xl md:text-4xl">{c.v}</p></button>)}
          </div>
          <p className="text-sm text-muted">This month: <b>{rs(Math.round(stats.month))}</b></p>
          <div className="card overflow-x-auto p-5"><p className="label">Latest orders (Sales sheet)</p>
            {stats.latest.map((x) => <p key={x.id} className="flex min-w-[480px] justify-between gap-3 border-t border-forest-900/5 py-2 text-sm"><span className="font-mono">{x.id}{x.web && <span className="ml-2 rounded-full bg-gold-300/60 px-2 py-0.5 text-[10px] font-bold">WEB</span>}</span><span className="flex-1">{x.name}</span><span>{x.date}</span><span className="w-24">{x.status}</span><b>{rs(Math.round(x.value))}</b></p>)}
            {stats.latest.length === 0 && <p className="text-sm text-muted">No orders yet.</p>}
          </div>
        </>
      )}
    </div>
  );
}

/** Number of website orders waiting to be confirmed (shown on the menu and in the browser tab). */
function NewBadge() {
  const { orders } = useOrders();
  const n = (orders ?? []).filter((o) => o.status === "pending").length;
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\) /, "");
    document.title = n ? `(${n}) ${base}` : base;
  }, [n]);
  if (!n) return null;
  return <span className="ml-auto rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{n} new</span>;
}

function AdminSync() {
  const [note, setNote] = useAdminSync();
  if (!note) return null;
  return <p role="status" className="mb-4 flex items-start justify-between gap-3 rounded-xl bg-sage-100 p-3 text-sm text-forest-800"><span>{note}</span><button type="button" onClick={() => setNote("")} className="font-bold">✕</button></p>;
}

/** Runs while the admin is open: puts the original catalog into the database if it is empty, and copies new website orders into the Sales sheet. */
function useAdminSync() {
  const [note, setNote] = useState("");
  useEffect(() => {
    let unsub = () => {};
    let alive = true;
    (async () => {
      const [{ db }, fs, catalog, sync] = await Promise.all([import("@/lib/firebase"), import("firebase/firestore"), import("@/lib/catalog"), import("@/lib/salesSync")]);
      try {
        const empty = (await fs.getDocs(fs.query(fs.collection(db(), catalog.COL.products), fs.limit(1)))).empty;
        if (empty) { await catalog.seedFromLegacy(); if (alive) setNote("Your products and categories are now saved in the database."); }
      } catch { /* ignore: shown in Products tab */ }
      unsub = fs.onSnapshot(fs.collection(db(), "orders"), async (s) => {
        if (!s.docs.some((d) => !d.data().salesSynced && sync.readyForSales(d.data().status))) return;
        try { const r = await sync.syncWebOrdersToSales(); if (r?.added && alive) setNote(`${r.added} confirmed order(s) added to the Sales sheet: ${r.orders.join(", ")}`); } catch (e) { if (alive) setNote(`Could not add website orders to Sales: ${(e as Error).message}`); }
      });
    })();
    return () => { alive = false; unsub(); };
  }, []);
  return [note, setNote] as const;
}

/** One-time step for the owner: put the new products and categories into the database (nothing existing is overwritten). */
function CatalogUpdate() {
  type Plan = Awaited<ReturnType<typeof import("@/lib/catalog").catalogUpdatePlan>>;
  const [plan, setPlan] = useState<Plan | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  useEffect(() => {
    let alive = true;
    import("@/lib/catalog").then((c) => c.catalogUpdatePlan()).then((p) => alive && setPlan(p)).catch(() => {});
    return () => { alive = false; };
  }, []);
  if (state === "done") return <p role="status" className="mb-4 rounded-xl bg-sage-100 p-3 text-sm text-forest-800">Done: the new products and categories are now live on the website.</p>;
  if (!plan || (!plan.products.length && !plan.categories.length && !plan.moveGhee.length && !plan.removeGheeCategory)) return null;
  const run = async () => {
    setState("saving");
    try {
      const c = await import("@/lib/catalog");
      await c.applyCatalogUpdate(plan);
      setState("done");
    } catch (e) {
      setErr((e as Error).message);
      setState("error");
    }
  };
  return (
    <section className="mb-6 rounded-2xl border border-gold-400 bg-gold-100/60 p-4 text-sm text-forest-900" aria-label="New products ready to add">
      <p className="font-bold">New products are ready to add to your store</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {plan.products.length > 0 && <li>{plan.products.length} new products: {plan.products.map((p) => p.name).join(", ")}</li>}
        {plan.categories.length > 0 && <li>New categories: {plan.categories.map((c) => c.name).join(", ")}</li>}
        {plan.moveGhee.length > 0 && <li>Desi Ghee moves to &ldquo;Oils, Ghee &amp; Sweeteners&rdquo; (its price and sizes stay the same)</li>}
        {plan.removeGheeCategory && <li>The old &ldquo;Organic Desi Ghee&rdquo; category is removed</li>}
      </ul>
      <p className="mt-2 text-xs text-muted">Your existing products, prices and orders are not changed.</p>
      <button type="button" onClick={run} disabled={state === "saving"} className="btn btn-primary mt-3">{state === "saving" ? "Adding…" : "Add now"}</button>
      {state === "error" && <p className="mt-2 text-destructive">Could not add: {err}</p>}
    </section>
  );
}

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const { categories } = useStore();
  const [tab, setTab] = useState<Tab>("orders");
  const ready = !loading && !!user && isAdmin;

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
            <button key={k} type="button" onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined} className={cn("flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold", tab === k ? "bg-gold-400 text-forest-950" : "text-cream-50/75 hover:bg-white/5")}><I className="size-4" />{l}{k === "orders" && <NewBadge />}</button>
          ))}
        </nav>
        <div className="mt-6 hidden space-y-2 border-t border-white/10 pt-4 text-sm md:block">
          <Link href="/" className="flex items-center gap-2 px-3 py-2 text-cream-50/75 hover:text-cream-50"><Store className="size-4" />View store</Link>
          <button type="button" onClick={async () => { const [{ signOut }, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase")]); await signOut(auth()); }} className="flex items-center gap-2 px-3 py-2 text-cream-50/75 hover:text-cream-50"><LogOut className="size-4" />Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-10">
        {ready && <AdminSync />}
        {ready && <CatalogUpdate />}
        <h1 className="mb-6 font-display text-3xl md:text-4xl">{TABS.find((t) => t.k === tab)?.l}</h1>
        {tab === "orders" && <OrdersBoard />}
        {tab === "overview" && <Overview go={setTab} />}
        {tab === "records" && <Records />}
        {tab === "products" && <Products categories={categories} />}
        {tab === "categories" && <Categories />}
        {tab === "offers" && <Offers />}
        {tab === "customers" && <Customers />}
        {tab === "inbox" && <InboxTab />}
        {tab === "content" && <Content />}
      </main>
    </div>
  );
}
