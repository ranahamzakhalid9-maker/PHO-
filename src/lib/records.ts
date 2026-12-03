"use client";
/**
 * Business records imported from the owner's Google Sheet (sales, purchasing, sampling, cash flow, packaging).
 * Stored admin-only in Firestore, in the sheet's own format:
 *   records/{tableId}            -> { title, columns: string[], kind, order, gid, importedAt }
 *   records/{tableId}/rows/{id}  -> { i: number, v: string[] }   (values aligned with `columns`, kept as text exactly as in the sheet)
 * Customer data never goes into the code or the Git repository: the admin's browser fetches the sheet and writes straight to Firestore.
 */
import { collection, doc, getDoc, onSnapshot, orderBy, query, setDoc, updateDoc, deleteDoc, writeBatch, getDocs, limit } from "firebase/firestore";
import { db } from "./firebase";

export type RecordTable = { id: string; title: string; columns: string[]; kind: "list" | "cashflow"; order: number; gid?: string; importedAt?: string };
export type RecordRow = { id: string; i: number; v: string[]; ref?: string };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** RFC-4180 CSV parser (handles quotes, commas and newlines inside cells). */
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export function sheetIdFromUrl(url: string) {
  return url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/)?.[1] ?? null;
}
export function gidsFromText(text: string) {
  return [...new Set([...text.matchAll(/gid=(\d+)/g)].map((m) => m[1]))];
}

async function fetchTab(sheetId: string, gid: string) {
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${gid}`);
  if (!r.ok) throw new Error(`Tab ${gid}: HTTP ${r.status}. Is the sheet shared as "Anyone with the link"?`);
  return parseCSV(await r.text());
}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const nonEmpty = (r: string[]) => r.some((c) => c.trim() !== "");

type Parsed = { id: string; title: string; kind: RecordTable["kind"]; columns: string[]; rows: string[][]; summary?: boolean };

/** Turn one sheet tab into a table, keeping the sheet's own columns and values. */
export function interpretTab(gid: string, raw: string[][]): Parsed | null {
  const rows = raw.filter(nonEmpty);
  if (!rows.length) return null;
  const h0 = rows[0].map(clean);
  const h0text = h0.join("|").toLowerCase();

  // Monthly cash-flow sheets: title row, then ["", "Description", "1-May", ...]
  if (/cash flow|reciepts and payments|receipts and payments/.test(h0text) && rows[1]?.[1]?.toLowerCase().startsWith("desc")) {
    const head = rows[1].map(clean);
    const m = head.slice(2).map((d) => d.split("-")[1]).find(Boolean) ?? "";
    const mi = MONTHS.findIndex((x) => x.toLowerCase() === m.toLowerCase());
    const lastDay = head.reduce((a, c, i) => (/^\d+-[A-Za-z]+$/.test(c) ? i : a), 1);
    const days = head.slice(2, lastDay + 1);
    const columns = ["Section", "Description", ...days, "Total"];
    const body = rows.slice(2).map((r) => {
      const v = r.map((x) => x.trim());
      return [v[0] ?? "", v[1] ?? "", ...days.map((_, k) => v[2 + k] ?? ""), v[lastDay + 1] ?? ""];
    });
    return { id: `cashflow-${String(mi + 1).padStart(2, "0")}`, title: `Cash Flow · ${FULL[mi] ?? m}`, kind: "cashflow", columns, rows: body };
  }

  // Pivot summaries (recomputed live from Sales instead of stored)
  if (h0text.startsWith("product|sum of sales value") || h0text.startsWith("month - month|customer name")) {
    return { id: h0text.startsWith("product") ? "summary-products" : "summary-customers", title: "", kind: "list", columns: h0, rows: [], summary: true };
  }

  // Regular list tables: keep only columns that have a header
  const keep = h0.map((h, i) => (h || i === 0 ? i : -1)).filter((i) => i >= 0 && (h0[i] || rows.slice(1).some((r) => (r[i] ?? "").trim())));
  const columns = keep.map((i) => h0[i] || "Item");
  const body = rows.slice(1).map((r) => keep.map((i) => (r[i] ?? "").trim())).filter(nonEmpty);
  const kindOf: [RegExp, string, string][] = [
    [/order id\|customer code/, "sales", "Sales"],
    [/batch no/, "purchasing", "Purchasing"],
    [/sample id/, "sampling", "Sampling"],
    [/cost per bag|price per kg\|unit/, "packaging", "Packaging Costs"],
  ];
  const k = kindOf.find(([re]) => re.test(h0text));
  return { id: k?.[1] ?? `tab-${gid}`, title: k?.[2] ?? `Sheet tab ${gid}`, kind: "list", columns, rows: body };
}

const ORDER: Record<string, number> = { sales: 1, purchasing: 2, sampling: 3, packaging: 4 };

/** Imports every tab. Never overwrites: a table that already exists in Firestore is skipped. */
export async function importFromSheet(sheetId: string, gids: string[], onProgress?: (s: string) => void) {
  const report: string[] = [];
  for (const gid of gids) {
    onProgress?.(`Reading tab ${gid}…`);
    const t = interpretTab(gid, await fetchTab(sheetId, gid));
    if (!t) { report.push(`Tab ${gid}: empty, skipped`); continue; }
    if (t.summary) { report.push(`${t.id === "summary-products" ? "Sales by product" : "Sales by customer"}: calculated automatically from Sales (not stored)`); continue; }
    const ref = doc(db(), "records", t.id);
    if ((await getDoc(ref)).exists()) { report.push(`${t.title}: already imported, skipped (nothing overwritten)`); continue; }
    onProgress?.(`Saving ${t.title} (${t.rows.length} rows)…`);
    for (let s = 0; s < t.rows.length; s += 400) {
      const b = writeBatch(db());
      t.rows.slice(s, s + 400).forEach((v, k) => b.set(doc(collection(ref, "rows")), { i: s + k, v }));
      await b.commit();
    }
    const order = ORDER[t.id] ?? (t.kind === "cashflow" ? 10 + Number(t.id.slice(-2)) : 50);
    await setDoc(ref, { title: t.title, columns: t.columns, kind: t.kind, order, gid, importedAt: new Date().toISOString() } satisfies Omit<RecordTable, "id">);
    report.push(`${t.title}: ${t.rows.length} rows imported`);
  }
  await setDoc(doc(db(), "records", "_source"), { sheetId, gids, at: new Date().toISOString(), title: "_source", columns: [], kind: "list", order: 999 });
  return report;
}

export function watchTables(cb: (t: RecordTable[]) => void, onErr?: (e: Error) => void) {
  return onSnapshot(
    collection(db(), "records"),
    (s) => cb(s.docs.filter((d) => d.id !== "_source").map((d) => ({ id: d.id, ...(d.data() as Omit<RecordTable, "id">) })).sort((a, b) => a.order - b.order)),
    (e) => onErr?.(e),
  );
}
export function watchRows(tableId: string, cb: (r: RecordRow[]) => void, onErr?: (e: Error) => void) {
  return onSnapshot(
    query(collection(db(), "records", tableId, "rows"), orderBy("i")),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RecordRow, "id">) }))),
    (e) => onErr?.(e),
  );
}
export async function readRows(tableId: string) {
  const s = await getDocs(query(collection(db(), "records", tableId, "rows"), orderBy("i")));
  return s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RecordRow, "id">) }));
}
export const updateRow = (tableId: string, rowId: string, v: string[]) => updateDoc(doc(db(), "records", tableId, "rows", rowId), { v });
export const deleteRow = (tableId: string, rowId: string) => deleteDoc(doc(db(), "records", tableId, "rows", rowId));
export async function addRow(tableId: string, width: number, after?: number) {
  const last = await getDocs(query(collection(db(), "records", tableId, "rows"), orderBy("i", "desc"), limit(1)));
  const i = after ?? (last.empty ? 0 : (last.docs[0].data().i as number) + 1);
  const r = doc(collection(db(), "records", tableId, "rows"));
  await setDoc(r, { i, v: Array(width).fill("") });
  return r.id;
}

/** Number from sheet text like "1,800", "Rs 900", "-86525.00". */
export const num = (s: string | undefined) => {
  const n = Number(String(s ?? "").replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
