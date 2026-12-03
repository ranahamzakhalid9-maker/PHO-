"use client";
import Image from "next/image";
import { useState } from "react";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { pctOff } from "@/lib/utils";
import type { Category, Product, Variant } from "@/lib/types";

const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export function blankProduct(id: string, cat: Category): Product {
  return {
    id, name: "", slug: "", category: cat.name, categorySlug: cat.slug, price: 0, originalPrice: 0, discountPercent: 0, unitRate: "",
    rating: 0, reviewsCount: 0, image: "", gallery: [], description: "", detailedDescription: "", netWeight: "", origin: "",
    inStock: true, stockStatus: "In Stock", bestseller: false, isOrganic: true, benefits: [], ingredients: "", howToUse: "",
    storageInstructions: "", deliveryInfo: "Fresh delivery available in Islamabad & Rawalpindi.", shelfLife: "", tags: [],
    variants: [{ size: "", price: 0, originalPrice: 0 }], active: true,
  };
}

export function ProductEditor({ initial, categories, onCancel, onSave }: { initial: Product; categories: Category[]; onCancel: () => void; onSave: (p: Product) => Promise<void> }) {
  const [p, setP] = useState<Product>(initial);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const setV = (i: number, patch: Partial<Variant>) => setP((x) => ({ ...x, variants: x.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));

  const upload = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/") || f.size > 5 * 1024 * 1024) return setErr("Please choose an image under 5 MB.");
    setUploading(true);
    setErr("");
    try {
      const { uploadProductImage } = await import("@/lib/catalog");
      const url = await uploadProductImage(f, p.id);
      setP((x) => ({ ...x, image: x.image || url, gallery: [...x.gallery.filter(Boolean), url] }));
    } catch (e) {
      setErr(`Upload failed: ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setErr("");
    const variants = p.variants.filter((v) => v.size.trim());
    if (!p.name.trim()) return setErr("Name is required.");
    if (!variants.length) return setErr("Add at least one variant (size + price).");
    if (variants.some((v) => !(v.price > 0))) return setErr("Every variant needs a price above 0.");
    if (!p.image) return setErr("Add a product image (upload or URL).");
    const cat = categories.find((c) => c.slug === p.categorySlug);
    const first = variants[0];
    const final: Product = {
      ...p,
      slug: p.slug || slugify(p.name),
      category: cat?.name ?? p.category,
      variants,
      price: first.price,
      originalPrice: first.originalPrice || first.price,
      discountPercent: pctOff(first.price, first.originalPrice),
      netWeight: variants.map((v) => v.size).join(" / "),
      gallery: p.gallery.length ? p.gallery : [p.image],
    };
    setBusy(true);
    try {
      await onSave(final);
    } catch (e) {
      setErr(`Save failed: ${(e as Error).message}`);
      setBusy(false);
    }
  };

  const ta = ({ k, label, rows = 3 }: { k: "description" | "detailedDescription" | "ingredients" | "howToUse" | "storageInstructions" | "deliveryInfo"; label: string; rows?: number }) => (
    <div><label className="label" htmlFor={`pe-${k}`}>{label}</label><textarea id={`pe-${k}`} rows={rows} className="field" value={p[k]} onChange={(e) => set(k, e.target.value)} /></div>
  );

  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-forest-950/50" role="dialog" aria-modal="true" aria-label="Edit product">
      <div className="h-full w-full max-w-3xl overflow-y-auto bg-cream-50 p-6 md:p-8" data-lenis-prevent>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-3xl">{initial.name ? `Edit: ${initial.name}` : "New product"}</h2>
          <button type="button" onClick={onCancel} className="grid size-10 place-items-center rounded-full bg-white" aria-label="Close"><X className="size-5" /></button>
        </div>
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="pe-name">Name *</label><input id="pe-name" className="field" value={p.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div><label className="label" htmlFor="pe-slug">URL slug</label><input id="pe-slug" className="field" value={p.slug} placeholder={slugify(p.name)} onChange={(e) => set("slug", slugify(e.target.value))} /></div>
            <div><label className="label" htmlFor="pe-cat">Category</label>
              <select id="pe-cat" className="field" value={p.categorySlug} onChange={(e) => set("categorySlug", e.target.value)}>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="label" htmlFor="pe-rate">Unit rate label</label><input id="pe-rate" className="field" value={p.unitRate} placeholder="Rs 200/Kg" onChange={(e) => set("unitRate", e.target.value)} /></div>
            <div><label className="label" htmlFor="pe-origin">Origin</label><input id="pe-origin" className="field" value={p.origin} onChange={(e) => set("origin", e.target.value)} /></div>
            <div><label className="label" htmlFor="pe-shelf">Shelf life</label><input id="pe-shelf" className="field" value={p.shelfLife} onChange={(e) => set("shelfLife", e.target.value)} /></div>
            <div><label className="label" htmlFor="pe-ss">Stock status label</label><input id="pe-ss" className="field" value={p.stockStatus} onChange={(e) => set("stockStatus", e.target.value)} /></div>
          </div>

          <fieldset className="card p-5">
            <legend className="label px-1">Variants · prices · stock</legend>
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 text-[11px] font-bold uppercase text-muted"><span>Size</span><span>Price (Rs)</span><span>Original (Rs)</span><span>Stock (opt.)</span><span /></div>
              {p.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2">
                  <input aria-label="Size" className="field py-2" value={v.size} placeholder="5 kg" onChange={(e) => setV(i, { size: e.target.value })} />
                  <input aria-label="Price" type="number" min={0} className="field py-2" value={v.price || ""} onChange={(e) => setV(i, { price: Number(e.target.value) })} />
                  <input aria-label="Original price" type="number" min={0} className="field py-2" value={v.originalPrice || ""} onChange={(e) => setV(i, { originalPrice: Number(e.target.value) })} />
                  <input aria-label="Stock" type="number" min={0} className="field py-2" value={v.stock ?? ""} placeholder="—" onChange={(e) => setV(i, { stock: e.target.value === "" ? undefined : Number(e.target.value) })} />
                  <button type="button" onClick={() => set("variants", p.variants.filter((_, j) => j !== i))} className="grid size-10 place-items-center text-destructive" aria-label="Remove variant"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => set("variants", [...p.variants, { size: "", price: 0, originalPrice: 0 }])} className="mt-3 flex items-center gap-1.5 text-sm font-bold text-forest-700"><Plus className="size-4" />Add variant</button>
          </fieldset>

          <div className="flex flex-wrap gap-5 text-sm font-semibold">
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-forest-800" checked={p.inStock} onChange={(e) => set("inStock", e.target.checked)} />In stock</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-forest-800" checked={p.bestseller} onChange={(e) => set("bestseller", e.target.checked)} />Bestseller badge</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-forest-800" checked={p.active !== false} onChange={(e) => set("active", e.target.checked)} />Visible in store</label>
          </div>

          <fieldset className="card p-5">
            <legend className="label px-1">Images</legend>
            <div className="flex flex-wrap gap-3">
              {p.gallery.filter(Boolean).map((g) => (
                <div key={g} className={`relative size-24 overflow-hidden rounded-xl border-2 ${g === p.image ? "border-gold-500" : "border-transparent"}`}>
                  <Image src={g} alt="" fill sizes="96px" className="object-cover" unoptimized />
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1 text-[10px] text-white">
                    <button type="button" onClick={() => set("image", g)}>{g === p.image ? "Main" : "Set main"}</button>
                    <button type="button" onClick={() => setP((x) => ({ ...x, gallery: x.gallery.filter((y) => y !== g), image: x.image === g ? "" : x.image }))}>Remove</button>
                  </div>
                </div>
              ))}
              <label className="grid size-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-forest-900/20 text-xs text-muted hover:border-forest-700">
                {uploading ? <Loader2 className="size-5 animate-spin" /> : <span className="flex flex-col items-center gap-1"><Upload className="size-5" />Upload</span>}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
              </label>
            </div>
            <label className="label mt-4" htmlFor="pe-img">…or main image URL</label>
            <input id="pe-img" className="field" value={p.image} onChange={(e) => setP((x) => ({ ...x, image: e.target.value, gallery: x.gallery.includes(e.target.value) || !e.target.value ? x.gallery : [e.target.value, ...x.gallery.filter((g) => g !== x.image)] }))} />
          </fieldset>

          {ta({ k: "description", label: "Short description" })}
          {ta({ k: "detailedDescription", label: "Detailed description", rows: 4 })}
          <div><label className="label" htmlFor="pe-ben">Benefits (one per line)</label><textarea id="pe-ben" rows={4} className="field" value={p.benefits.join("\n")} onChange={(e) => set("benefits", lines(e.target.value))} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {ta({ k: "ingredients", label: "Ingredients", rows: 2 })}
            {ta({ k: "howToUse", label: "How to use", rows: 2 })}
            {ta({ k: "storageInstructions", label: "Storage", rows: 2 })}
            {ta({ k: "deliveryInfo", label: "Delivery info", rows: 2 })}
          </div>
          <div><label className="label" htmlFor="pe-tags">Tags (comma separated)</label><input id="pe-tags" className="field" value={p.tags.join(", ")} onChange={(e) => set("tags", e.target.value.split(",").map((t) => t.trim()).filter(Boolean))} /></div>
        </div>
        {err && <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{err}</p>}
        <div className="sticky bottom-0 mt-6 flex justify-end gap-3 bg-cream-50 py-4">
          <button type="button" onClick={onCancel} className="btn btn-ghost text-forest-800">Cancel</button>
          <button type="button" onClick={save} disabled={busy || uploading} className="btn btn-primary">{busy && <Loader2 className="size-4 animate-spin" />}Save product</button>
        </div>
      </div>
    </div>
  );
}
