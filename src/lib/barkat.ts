/**
 * Barkat Uncle's brain: reactions, suggestions and answers.
 * Everything factual comes from the live catalog (products, variants, prices) and BUSINESS / PRICING.
 * When he doesn't know something he says so and points to WhatsApp, instead of guessing.
 */
import { BUSINESS, PRICING } from "@/data/business";
import { rs } from "@/lib/utils";
import type { CartLine, Product } from "@/lib/types";

export type Pose = "idle" | "wave" | "thumbs" | "celebrate" | "think" | "ohno";
export const POSES: Pose[] = ["idle", "wave", "thumbs", "celebrate", "think", "ohno"];

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/* ---------------------------------------------------------------- reactions */
export function reaction(kind: "add" | "inc" | "dec" | "remove" | "empty", name = ""): { pose: Pose; text: string } {
  const n = name || "yeh cheez";
  switch (kind) {
    case "add":
      return {
        pose: pick<Pose>(["celebrate", "thumbs"]),
        text: pick([
          `Wah ji wah! ${n} basket mein aa gaya. Ab rotiyan bhi muskurayengi!`,
          `Shabash! ${n} le liya. Ammi khush, abbu khush, sab khush!`,
          `Barkat hi barkat! ${n} aap ki tokri mein.`,
          `Bohat aala intikhab! ${n} pakka ho gaya.`,
        ]),
      };
    case "inc":
      return {
        pose: "thumbs",
        text: pick([
          `Aik aur ${n}? Lagta hai mehmaan aa rahe hain!`,
          `Ziada ${n}, ziada barkat. Bilkul theek!`,
          `Waah, ${n} ki tadaad barh gayi. Dastarkhwan bhara rahega!`,
        ]),
      };
    case "dec":
      return {
        pose: "think",
        text: pick([
          `Thora kam kar diya? Koi baat nahi, jitni zaroorat utna hi lein.`,
          `Hmm, ${n} kam ho gaya. Hisaab-kitaab pakka rakhna achi baat hai!`,
          `Theek hai beta, ${n} ki tadaad kam kar di.`,
        ]),
      };
    case "remove":
      return {
        pose: "ohno",
        text: pick([
          `Arre! ${n} nikal diya? Dil chhota na karein, jab chahein wapas daal lein.`,
          `Oh ho! ${n} chala gaya. Khair, aap ki marzi, aap ka basket!`,
        ]),
      };
    case "empty":
      return { pose: "ohno", text: "Basket bilkul khaali ho gaya! Jab dil kare, main yahin hoon." };
  }
}

export const GREETINGS = [
  "Assalam-o-Alaikum! Main Barkat Uncle. Kuch poochna ho to mujh par click karein.",
  "Khush aamdeed! Taaza chakki ka atta aur desi ghee, sab yahin milega.",
];

/* ---------------------------------------------------------------- totals */
export type Totals = { subtotal: number; count: number; delivery: number; discount: number; total: number };

/** Plain-language breakdown, using the same delivery rates the checkout uses. */
export function totalsNote(t: Totals) {
  if (!t.count) return "Basket abhi khaali hai. Koi cheez daalein to main poora hisaab bata dunga.";
  return `${t.count} item, ${rs(t.subtotal)} ka saaman. Standard delivery ${rs(PRICING.delivery.standard)} (${PRICING.deliveryLabels.standard.eta}). Express chahiye to ${rs(PRICING.delivery.express)} (${PRICING.deliveryLabels.express.eta}). Delivery sirf ${PRICING.cities.join(" aur ")} mein hoti hai.`;
}

/* ---------------------------------------------------------------- suggestions */
const isGhee = (p: { slug: string; category?: string }) => p.slug.includes("ghee") || (p.category ?? "").toLowerCase().includes("ghee");

/** One relevant product from the real inventory that isn't in the basket yet. */
export function recommend(products: Product[], lines: CartLine[]): { product: Product; why: string } | null {
  const live = products.filter((p) => p.inStock !== false && p.active !== false && p.variants?.length);
  const inCart = new Set(lines.map((l) => l.productId));
  const avail = live.filter((p) => !inCart.has(p.id));
  if (!avail.length) return null;
  const hasFlour = lines.some((l) => !isGhee({ slug: l.slug, category: l.category }));
  const hasGhee = lines.some((l) => isGhee({ slug: l.slug, category: l.category }));
  if (hasFlour && !hasGhee) {
    const g = avail.find((p) => isGhee(p));
    if (g) return { product: g, why: "Garam garam roti, upar se aik chamach desi ghee. Kya baat hai!" };
  }
  if (hasGhee && !hasFlour) {
    const f = avail.find((p) => !isGhee(p) && p.bestseller) ?? avail.find((p) => !isGhee(p));
    if (f) return { product: f, why: "Ghee to le liya, ab roti ke liye taaza atta bhi ho jaye?" };
  }
  const best = avail.find((p) => p.bestseller) ?? avail[0];
  return { product: best, why: lines.length ? "Aur kuch? Yeh bhi bohat pasand kiya jata hai." : "Shuru karna ho to yeh dekhein, hamara mashhoor item." };
}

export const priceLine = (p: Product) => p.variants.map((v) => `${v.size}: ${rs(v.price)}`).join(" · ");

/* ---------------------------------------------------------------- ask barkat uncle */
export type Answer = { text: string; link?: { href: string; label: string; external?: boolean } };

const has = (q: string, ...w: string[]) => w.some((x) => q.includes(x));

function findProduct(q: string, products: Product[]): Product | undefined {
  const rules: [string[], (p: Product) => boolean][] = [
    [["ghee", "ghi", "گھی"], (p) => isGhee(p)],
    [["multigrain", "multi grain", "multi"], (p) => p.slug.includes("multigrain")],
    [["stone", "chakki", "pathar", "patthar"], (p) => p.slug.includes("stone")],
    [["brown", "mixed", "mix"], (p) => p.slug.includes("brown")],
    [["white", "safaid", "safed", "maida"], (p) => p.slug.includes("white") && !p.slug.includes("brown")],
    [["desi wheat", "premium desi", "desi atta", "gandum"], (p) => p.slug.includes("premium-desi-wheat")],
  ];
  for (const [words, test] of rules) if (has(q, ...words)) return products.find(test);
  return products.find((p) => q.includes(p.name.toLowerCase()));
}

export function answer(raw: string, products: Product[]): Answer {
  const q = ` ${raw.toLowerCase().trim()} `;
  const wa = (msg: string): Answer["link"] => ({ href: `https://wa.me/${BUSINESS.whatsappIntl}?text=${encodeURIComponent(msg)}`, label: "WhatsApp par poochein", external: true });
  const p = findProduct(q, products);

  if (has(q, "track", "status", "kahan hai mera", "order kahan", "mera order")) {
    return { text: "Apna order ID daal kar status yahan dekh sakte hain.", link: { href: "/track", label: "Order track karein" } };
  }
  if (has(q, "payment", "pay ", "cash", "cod", "easypaisa", "jazzcash", "paise kaise", "adaigi")) {
    return { text: "Cash on Delivery (parcel milne par cash), ya Easypaisa / JazzCash: is surat mein hamari team aap se rabta karegi." };
  }
  if (has(q, "karachi", "lahore", "multan", "faisalabad", "peshawar", "city", "shehar", "area", "kahan deliver", "deliver hota", "kahan tak")) {
    return { text: `Abhi delivery sirf ${PRICING.cities.join(" aur ")} mein hoti hai (${BUSINESS.deliveryScope}).` };
  }
  if (has(q, "delivery", "charges", "charge", "shipping", "kitne din", "kab tak", "kab milega", "time")) {
    return {
      text: `Standard delivery ${rs(PRICING.delivery.standard)} (${PRICING.deliveryLabels.standard.eta}), Express ${rs(PRICING.delivery.express)} (${PRICING.deliveryLabels.express.eta}). Sirf ${PRICING.cities.join(" aur ")} mein. Checkout par aap khud choose karte hain.`,
    };
  }
  if (has(q, "contact", "phone", "number", "whatsapp", "rabta", "email", "address", "pata")) {
    return { text: `WhatsApp / phone: ${BUSINESS.phoneDisplay}. Email: ${BUSINESS.email}. Pata: ${BUSINESS.address}.`, link: wa("Assalam-o-Alaikum!") };
  }
  if (has(q, "return", "refund", "wapas", "exchange", "badal")) {
    return { text: "Wapsi aur refund ki tafseel hamari policy mein likhi hai. Kuch aur poochna ho to team se WhatsApp par baat karein.", link: { href: "/policies", label: "Policies dekhein" } };
  }

  if (p) {
    if (has(q, "price", "qeemat", "keemat", "rate", "kitne ka", "kitne ki", "kitna", "cost", "paise")) return { text: `${p.name}: ${priceLine(p)}.`, link: { href: `/shop/${p.slug}`, label: "Product dekhein" } };
    if (has(q, "ingredient", "kis cheez", "kya hai", "mein kya", "banta")) return { text: `${p.name}: ${p.ingredients || p.description}`, link: { href: `/shop/${p.slug}`, label: "Tafseel dekhein" } };
    if (has(q, "shelf", "kitne din", "kab tak chale", "expiry", "kharab")) return { text: p.shelfLife ? `${p.name}: ${p.shelfLife}.` : "Is ki shelf life mere paas likhi hui nahi hai.", link: p.shelfLife ? undefined : wa(`${p.name} ki shelf life kitni hai?`) };
    if (has(q, "store", "rakh", "sambhal", "storage")) return { text: p.storageInstructions || "Storage ki hidayat mere paas likhi hui nahi hai.", link: { href: `/shop/${p.slug}`, label: "Product dekhein" } };
    if (has(q, "use", "istemal", "kaise", "roti", "goondh", "gundh")) return { text: p.howToUse || p.description, link: { href: `/shop/${p.slug}`, label: "Product dekhein" } };
    return { text: `${p.name}: ${p.description} Qeemat: ${priceLine(p)}.`, link: { href: `/shop/${p.slug}`, label: "Product dekhein" } };
  }

  if (has(q, "price", "qeemat", "keemat", "rate", "kitne")) {
    return { text: products.map((x) => `${x.name}: ${priceLine(x)}`).join("\n"), link: { href: "/shop", label: "Saare products" } };
  }
  if (has(q, "kaun sa", "konsa", "best", "suggest", "recommend", "kya loon", "kya lun")) {
    const b = products.filter((x) => x.bestseller).map((x) => x.name);
    return { text: b.length ? `Hamare bestsellers: ${b.join(", ")}. Har aik ki tafseel product page par hai.` : "Saare products shop mein dekhein.", link: { href: "/shop", label: "Shop dekhein" } };
  }
  if (has(q, "salam", "hello", "hi ", "aoa", "assalam")) return { text: "Wa Alaikum Assalam! Batayein, kya madad karun? Delivery, qeemat, payment, kuch bhi poochein." };

  return { text: "Is ka pakka jawab mere paas nahi hai, aur main andaza laga kar galat nahi bataunga. Hamari team WhatsApp par foran bata degi.", link: wa(raw) };
}

export const QUICK_QUESTIONS = ["Delivery kitne ki hai?", "Kahan deliver hota hai?", "Payment kaise hogi?", "Desi ghee ki qeemat?", "Mera order kahan hai?"];
