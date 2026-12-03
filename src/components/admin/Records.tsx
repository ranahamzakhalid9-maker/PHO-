"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Download, Loader2, Plus, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RecordRow, RecordTable } from "@/lib/records";

const SUMMARY_PRODUCTS = "__sum_products";
const SUMMARY_CUSTOMERS = "__sum_customers";
const PAGE = 100;
const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString("en-PK");

function useRows(tableId: string | null) {
  const [rows, setRows] = useState<RecordRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!tableId) return;
    setRows(null);
    let u = () => {};
    import("@/lib/records").then((m) => (u = m.watchRows(tableId, setRows, (e) => setErr(e.message))));
    return () => u();
  }, [tableId]);
  return { rows, err };
}

/** Editable spreadsheet-style cell: saves when you leave the cell. */
function Cell({ value, onSave, wide, readOnly }: { value: string; onSave: (v: string) => void; wide?: boolean; readOnly?: boolean }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  if (readOnly) return <span className="block px-2 py-1.5 font-semibold">{value}</span>;
  return (
    <input
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== value && onSave(v)}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      className={cn("w-full min-w-[80px] rounded bg-transparent px-2 py-1.5 outline-none focus:bg-white focus:ring-2 focus:ring-forest-600", wide && "min-w-[220px]")}
    />
  );
}

/** Cash flow: "Total Receipts", "Total Payments" and "Net Cash Available" rows and the Total column are calculated. */
function cashflowView(rows: RecordRow[], width: number) {
  const out = rows.map((r) => ({ ...r, v: [...r.v], computed: false }));
  const label = (r: { v: string[] }) => (r.v[0] || r.v[1] || "").toLowerCase();
  const days = (r: { v: string[] }) => r.v.slice(2, width - 1);
  const zero = () => Array(width - 3).fill(0) as number[];
  let section: "rec" | "pay" | null = null;
  const rec = zero();
  const pay = zero();
  const toNum = (s: string) => Number(String(s).replace(/[^0-9.\-]/g, "")) || 0;
  for (const r of out) {
    const l = label(r);
    if (/^rec/.test(l) && !r.v[1]) { section = "rec"; continue; }
    if (/^payments/.test(l) && !r.v[1]) { section = "pay"; continue; }
    const setRow = (vals: number[]) => { vals.forEach((n, k) => (r.v[2 + k] = n ? fmt(n) : "0")); r.v[width - 1] = fmt(vals.reduce((a, b) => a + b, 0)); r.computed = true; };
    if (/total rec/.test(l)) { setRow(rec); section = null; continue; }
    if (/total pay/.test(l)) { setRow(pay); section = null; continue; }
    if (/net cash/.test(l)) { setRow(rec.map((n, k) => n - pay[k])); continue; }
    if (section && r.v[1]) {
      const d = days(r).map(toNum);
      d.forEach((n, k) => (section === "rec" ? (rec[k] += n) : (pay[k] += n)));
      r.v[width - 1] = fmt(d.reduce((a, b) => a + b, 0));
    }
  }
  return out;
}

function Grid({ table }: { table: RecordTable }) {
  const { rows, err } = useRows(table.id);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const width = table.columns.length;
  const isCash = table.kind === "cashflow";

  const view = useMemo(() => {
    if (!rows) return [];
    const base = isCash ? cashflowView(rows, width) : rows.map((r) => ({ ...r, computed: false }));
    const s = q.trim().toLowerCase();
    return s ? base.filter((r) => r.v.join(" ").toLowerCase().includes(s)) : base;
  }, [rows, q, isCash, width]);
  useEffect(() => setPage(0), [q, table.id]);

  const numericCols = useMemo(() => {
    if (!rows || isCash) return new Set<number>();
    return new Set(table.columns.map((_, c) => c).filter((c) => {
      const vals = rows.map((r) => r.v[c]).filter((x) => x && x.trim());
      return vals.length > 0 && vals.filter((x) => /^-?[\d,]+(\.\d+)?$/.test(x.trim())).length / vals.length > 0.9 && !/id|code|phone|batch|per |unit/i.test(table.columns[c]);
    }));
  }, [rows, isCash, table.columns]);

  const save = async (r: RecordRow, c: number, val: string) => {
    const { updateRow } = await import("@/lib/records");
    const v = Array.from({ length: width }, (_, k) => r.v[k] ?? "");
    v[c] = val;
    await updateRow(table.id, r.id, v);
    if (r.ref && /delivery status/i.test(table.columns[c])) {
      const { pushStatusToOrder } = await import("@/lib/salesSync");
      await pushStatusToOrder(r.ref, val);
    }
  };
  const add = async () => {
    setBusy(true);
    try { const { addRow } = await import("@/lib/records"); await addRow(table.id, width); setQ(""); setPage(Math.floor((rows?.length ?? 0) / PAGE)); } finally { setBusy(false); }
  };
  const del = async (r: RecordRow) => {
    if (!confirm(`Delete this row?\n\n${r.v.filter(Boolean).slice(0, 4).join(" · ")}`)) return;
    const { deleteRow } = await import("@/lib/records");
    await deleteRow(table.id, r.id);
  };
  const exportCsv = () => {
    const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
    const csv = [table.columns, ...view.map((r) => r.v)].map((r) => r.map((x) => esc(x ?? "")).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = `${table.title}.csv`;
    a.click();
  };

  if (err) return <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{err}</p>;
  if (!rows) return <Loader2 className="mx-auto size-6 animate-spin" />;
  const shown = view.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.ceil(view.length / PAGE);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><input className="field py-2 pl-9" placeholder="Search name, phone, product…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <span className="text-sm text-muted">{view.length} rows</span>
        <button type="button" onClick={exportCsv} className="btn btn-ghost py-2 text-forest-800"><Download className="size-4" />Download</button>
        <button type="button" onClick={add} disabled={busy} className="btn btn-primary py-2"><Plus className="size-4" />Add row</button>
      </div>
      {isCash && <p className="mb-3 text-xs text-muted">Total column, Total Receipts, Total Payments and Net Cash Available are calculated automatically.</p>}
      <div className="max-h-[70vh] overflow-auto rounded-2xl border border-forest-900/10 bg-white" data-lenis-prevent>
        <table className="w-full border-collapse text-[13px]">
          <thead className="sticky top-0 z-10 bg-cream-100 text-left text-[11px] uppercase text-muted">
            <tr>{table.columns.map((c, i) => <th key={i} className="whitespace-nowrap border-b border-forest-900/10 px-2 py-2">{c}</th>)}<th className="border-b border-forest-900/10" /></tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className={cn("border-b border-forest-900/5 hover:bg-cream-50", r.computed && "bg-sage-100/60")}>
                {table.columns.map((col, c) => (
                  <td key={c} className="p-0">
                    <Cell value={r.v[c] ?? ""} readOnly={r.computed || (isCash && c === width - 1)} wide={/address|name|description|product/i.test(col)} onSave={(val) => save(r, c, val)} />
                  </td>
                ))}
                <td className="whitespace-nowrap p-0 pr-2 text-right">{r.ref && <span title="Order placed on the website" className="mr-1 rounded-full bg-gold-300/60 px-2 py-0.5 text-[10px] font-bold">WEB</span>}{!r.computed && <button type="button" onClick={() => del(r)} className="p-1.5 text-destructive/70 hover:text-destructive" aria-label="Delete row"><Trash2 className="size-3.5" /></button>}</td>
              </tr>
            ))}
          </tbody>
          {numericCols.size > 0 && (
            <tfoot className="sticky bottom-0 bg-cream-100 font-bold">
              <tr>{table.columns.map((_, c) => <td key={c} className="px-2 py-2">{c === 0 ? "Total" : numericCols.has(c) ? fmt(view.reduce((a, r) => a + (Number(String(r.v[c] ?? "").replace(/,/g, "")) || 0), 0)) : ""}</td>)}<td /></tr>
            </tfoot>
          )}
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2 text-sm">
          <button type="button" className="btn btn-ghost py-1.5 text-forest-800" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page + 1} of {pages}</span>
          <button type="button" className="btn btn-ghost py-1.5 text-forest-800" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

/** "SUM of …" pivot tabs from the sheet, recalculated live from the Sales table. */
function Summary({ salesTable, kind }: { salesTable: RecordTable; kind: "products" | "customers" }) {
  const { rows } = useRows(salesTable.id);
  const col = (re: RegExp) => salesTable.columns.findIndex((c) => re.test(c));
  const data = useMemo(() => {
    if (!rows) return null;
    const P = col(/^product/i), V = col(/sales value/i), Q = col(/quan/i), C = col(/customer name/i), M = col(/^month/i);
    const n = (s?: string) => Number(String(s ?? "").replace(/[^0-9.\-]/g, "")) || 0;
    const m = new Map<string, { a: string; b: string; v: number; q: number }>();
    rows.forEach((r) => {
      const a = kind === "products" ? (r.v[P] ?? "").trim() : (r.v[M] ?? "").trim();
      const b = kind === "products" ? "" : (r.v[C] ?? "").trim();
      const k = `${a}||${b}`;
      const e = m.get(k) ?? { a, b, v: 0, q: 0 };
      e.v += n(r.v[V]); e.q += n(r.v[Q]);
      m.set(k, e);
    });
    return [...m.values()].sort((x, y) => (kind === "products" ? x.a.localeCompare(y.a) : 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, kind]);
  if (!data) return <Loader2 className="mx-auto size-6 animate-spin" />;
  const total = data.reduce((a, r) => a + r.v, 0);
  return (
    <div className="max-h-[70vh] overflow-auto rounded-2xl border border-forest-900/10 bg-white" data-lenis-prevent>
      <p className="p-3 text-xs text-muted">Calculated automatically from the Sales table. Edit Sales and this updates.</p>
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-cream-100 text-left text-[11px] uppercase text-muted"><tr>{kind === "products" ? <><th className="p-2">Product</th><th className="p-2">SUM of Sales Value</th><th className="p-2">SUM of Quantity Ordered (kg)</th></> : <><th className="p-2">Month</th><th className="p-2">Customer Name</th><th className="p-2">SUM of Sales Value</th></>}</tr></thead>
        <tbody>{data.map((r, i) => <tr key={i} className="border-t border-forest-900/5">{kind === "products" ? <><td className="p-2">{r.a || "(blank)"}</td><td className="p-2">{fmt(r.v)}</td><td className="p-2">{fmt(r.q)}</td></> : <><td className="p-2">{r.a}</td><td className="p-2">{r.b}</td><td className="p-2">{fmt(r.v)}</td></>}</tr>)}</tbody>
        <tfoot className="sticky bottom-0 bg-cream-100 font-bold"><tr><td className="p-2">Grand Total</td>{kind === "products" ? <><td className="p-2">{fmt(total)}</td><td className="p-2">{fmt(data.reduce((a, r) => a + r.q, 0))}</td></> : <><td /><td className="p-2">{fmt(total)}</td></>}</tr></tfoot>
      </table>
    </div>
  );
}

function ImportPanel({ hasData }: { hasData: boolean }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [report, setReport] = useState<string[] | null>(null);
  const run = async () => {
    const { sheetIdFromUrl, gidsFromText, importFromSheet } = await import("@/lib/records");
    const id = sheetIdFromUrl(url);
    const gids = gidsFromText(url);
    if (!id || !gids.length) return setReport(["Paste the links of every tab (each link contains gid=…)."]);
    if (!confirm(`Import ${gids.length} tabs from this Google Sheet?\nTables that already exist are skipped. Nothing is overwritten.`)) return;
    setBusy(true);
    setReport(null);
    try { setReport(await importFromSheet(id, gids, setProgress)); } catch (e) { setReport([`Failed: ${(e as Error).message}`]); } finally { setBusy(false); setProgress(""); }
  };
  return (
    <div className={cn("card space-y-3 p-5", hasData && "opacity-90")}>
      <p className="font-display text-xl">Import from Google Sheets</p>
      <p className="text-sm text-muted">Paste the links to every tab of your sheet (one per line). The sheet must be shared as &quot;Anyone with the link can view&quot;. Existing tables are never overwritten.</p>
      <textarea rows={4} className="field font-mono text-xs" placeholder="https://docs.google.com/spreadsheets/d/…/edit#gid=…" value={url} onChange={(e) => setUrl(e.target.value)} />
      <div className="flex items-center gap-3"><button type="button" onClick={run} disabled={busy || !url.trim()} className="btn btn-primary">{busy && <Loader2 className="size-4 animate-spin" />}Import</button><span className="text-sm text-muted" role="status">{progress}</span></div>
      {report && <ul className="rounded-xl bg-cream-100 p-4 text-sm">{report.map((r, i) => <li key={i}>• {r}</li>)}</ul>}
    </div>
  );
}

export function Records() {
  const [tables, setTables] = useState<RecordTable[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    let u = () => {};
    import("@/lib/records").then((m) => (u = m.watchTables(setTables, (e) => { setErr(e.message); setTables([]); })));
    return () => u();
  }, []);
  const sales = tables?.find((t) => t.id === "sales");
  const tabs = [
    ...(tables ?? []).map((t) => ({ id: t.id, title: t.title })),
    ...(sales ? [{ id: SUMMARY_PRODUCTS, title: "Sales by Product" }, { id: SUMMARY_CUSTOMERS, title: "Sales by Customer" }] : []),
    { id: "__import", title: "+ Import" },
  ];
  const current = active ?? (tables?.length ? tables[0].id : "__import");
  const table = tables?.find((t) => t.id === current);

  if (err) return <p className="flex gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"><AlertTriangle className="size-4 shrink-0" />{err.includes("permission") ? "Permission denied. Update the Firestore rules (records section) and make sure you are an admin." : err}</p>;
  if (!tables) return <Loader2 className="mx-auto size-6 animate-spin" />;
  return (
    <div>
      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-forest-900/10 pb-px" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={current === t.id} onClick={() => setActive(t.id)} className={cn("shrink-0 rounded-t-lg px-3 py-2 text-sm font-semibold", current === t.id ? "bg-white text-forest-900 shadow-sm" : "text-muted hover:text-forest-800")}>{t.title}</button>
        ))}
      </div>
      {current === "__import" && <ImportPanel hasData={tables.length > 0} />}
      {current === SUMMARY_PRODUCTS && sales && <Summary salesTable={sales} kind="products" />}
      {current === SUMMARY_CUSTOMERS && sales && <Summary salesTable={sales} kind="customers" />}
      {table && <Grid key={table.id} table={table} />}
    </div>
  );
}
