/**
 * Barkat Chacha's brain: reactions, live price maths, suggestions, tips and answers, in Roman Urdu or English.
 * Every fact comes from the live catalog (products, variants, prices) or BUSINESS / PRICING; the price maths
 * uses the cart's own `cartTotals`. When he doesn't know something he says so and points to WhatsApp.
 * No health claims, no invented offers: there is no free-delivery rule, so he never promises one.
 */
import { BUSINESS, PRICING } from "@/data/business";
import { cartTotals } from "@/store/cart";
import { rs } from "@/lib/utils";
import type { CartLine, Product } from "@/lib/types";

export type Lang = "ur" | "en";
export type Pose = "idle" | "wave" | "thumbs" | "celebrate" | "think" | "ohno";
export const POSES: Pose[] = ["idle", "wave", "thumbs", "celebrate", "think", "ohno"];

const L = (lang: Lang, ur: string, en: string) => (lang === "en" ? en : ur);

/** pick a variant, avoiding the line he said last time (not repetitive) */
let last = "";
function pick(a: string[]) {
  const pool = a.length > 1 ? a.filter((x) => x !== last) : a;
  last = pool[Math.floor(Math.random() * pool.length)];
  return last;
}

/* ---------------------------------------------------------------- reactions */
export type ReactionKind = "add" | "inc" | "dec" | "remove" | "empty" | "multi" | "view" | "variant" | "qty" | "cart";

export function reaction(kind: ReactionKind, lang: Lang, name = ""): { pose: Pose; text: string } {
  const n = name || L(lang, "yeh cheez", "this item");
  const u = lang === "en";
  switch (kind) {
    case "view":
      return {
        pose: "wave",
        text: u
          ? pick([`Excellent choice! ${n}. Pick a pack size and quantity, and I'll tell you the total.`, `Quality matters! ${n}. Select the quantity and I'll work out the price.`])
          : pick([`Wah janab! Bohat achha intikhab kiya hai! ${n}. Is product ki quantity select karein, main total bata deta hoon.`, `Janab, quality ka mamla hai. Pure Harvest ka intikhab karein! ${n}: kitni quantity chahiye aapko?`]),
      };
    case "variant":
      return { pose: "think", text: u ? "Pack size changed. Here's the new price:" : "Pack size badal gaya. Naya hisaab yeh raha:" };
    case "qty":
      return { pose: "think", text: u ? "How many do you need? Your live total:" : "Kitni quantity chahiye aapko? Live hisaab:" };
    case "add":
      return {
        pose: "celebrate",
        text: u ? pick([`Wonderful! ${n} is in your basket.`, `Great pick! ${n} added.`]) : pick([`Wah ji wah! Basket mein barkat aa gayi! ${n} add ho gaya.`, `Wah ji wah! ${n} basket mein aa gaya. Basket mein barkat aa gayi!`]),
      };
    case "multi":
      return { pose: "thumbs", text: u ? `Your shopping is going well! ${n} added too.` : `Janab, aapki shopping achhi ja rahi hai! ${n} bhi aa gaya.` };
    case "inc":
      return { pose: "thumbs", text: u ? pick([`A well-stocked home is a happy home! More ${n}.`, `More ${n}, good thinking!`]) : pick([`Janab, ghar ka stock achha hona chahiye! ${n} ki quantity barh gayi.`, `Janab, ghar ka stock achha hona chahiye! Aik aur ${n}.`]) };
    case "dec":
      return { pose: "think", text: u ? `No problem, ${n} reduced. Buy just what you need.` : `Koi baat nahi janab, ${n} kam kar diya. Jitni zaroorat, utna hi lein.` };
    case "remove":
      return { pose: "ohno", text: u ? "No problem, shop the way you like." : "Koi baat nahi janab, apni pasand se shopping karein." };
    case "empty":
      return { pose: "ohno", text: u ? "Your basket is empty right now! Let's find something you like." : "Janab, basket abhi khaali hai! Chaliye kuch pasand karte hain." };
    case "cart":
      return { pose: "thumbs", text: u ? "Here's your basket. Check it once and then go to checkout." : "Yeh raha aapka basket, janab. Aik nazar dekh lein, phir checkout." };
  }
}

export function greeting(lang: Lang) {
  return lang === "en"
    ? pick(["Assalam-o-Alaikum! I'm Barkat Chacha. Tap me for prices, totals or help.", "Welcome! Fresh chakki atta and desi ghee, all right here. Tap me if you need help."])
    : pick(["Assalam-o-Alaikum janab! Main Barkat Chacha. Qeemat, hisaab ya madad chahiye to mujh par click karein.", "Khush aamdeed janab! Taaza chakki ka atta aur desi ghee, sab yahin milega."]);
}

export function orderCelebration(lang: Lang, orderId?: string) {
  const id = orderId ? ` (${orderId})` : "";
  return lang === "en"
    ? `Congratulations! Your order${id} has been placed successfully. Our team will confirm it with you soon. Thank you for choosing Pure Harvest Organics!`
    : `Mubarak ho janab! Aapka order${id} successfully book ho gaya hai. Hamari team jald aap se confirm karegi. Pure Harvest Organics ka shukriya!`;
}

/* ---------------------------------------------------------------- live price maths */
export type DeliveryKind = keyof typeof PRICING.delivery;

/** Price of the current selection, and what the basket would come to with it, using the cart's own maths. */
export function selectionQuote(p: Product, variantIndex: number, qty: number, lines: CartLine[], couponPercent: number, delivery: DeliveryKind) {
  const v = p.variants[variantIndex] ?? p.variants[0];
  const unit = v?.price ?? p.price;
  const size = v?.size ?? p.netWeight;
  const subtotal = unit * qty;
  const key = `${p.id}::${size}`;
  const inCart = lines.find((l) => l.key === key)?.quantity ?? 0;
  // same merge rule as useCart.add: an existing line for this pack just grows
  const projected: CartLine[] = inCart
    ? lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(99, l.quantity + qty) } : l))
    : [...lines, { key, productId: p.id, slug: p.slug, name: p.name, baseName: p.name, size, price: unit, originalPrice: unit, image: "", category: p.category, quantity: qty }];
  return { name: p.name, size, qty, unit, subtotal, inCart, withCart: cartTotals(projected, couponPercent, PRICING.delivery[delivery]) };
}

export function quoteLine(q: ReturnType<typeof selectionQuote>, lang: Lang) {
  return L(lang, `${q.name} (${q.size}): ${q.qty} × ${rs(q.unit)} = ${rs(q.subtotal)}.`, `${q.name} (${q.size}): ${q.qty} × ${rs(q.unit)} = ${rs(q.subtotal)}.`);
}

export function cartLine(t: ReturnType<typeof cartTotals>, lang: Lang) {
  if (!t.count) return "";
  return L(lang, ` Basket: ${t.count} item, ${rs(t.subtotal)} + delivery ${rs(t.delivery)} = ${rs(t.total)}.`, ` Basket: ${t.count} items, ${rs(t.subtotal)} + delivery ${rs(t.delivery)} = ${rs(t.total)}.`);
}

/* ---------------------------------------------------------------- suggestions */
const isGhee = (p: { slug: string; category?: string }) => p.slug.includes("ghee") || (p.category ?? "").toLowerCase().includes("ghee");

/** One product from the real inventory that isn't in the basket yet. */
export function recommend(products: Product[], lines: CartLine[], lang: Lang, exceptId?: string): { product: Product; why: string } | null {
  const live = products.filter((p) => p.inStock !== false && p.active !== false && p.variants?.length);
  const inCart = new Set(lines.map((l) => l.productId));
  const avail = live.filter((p) => !inCart.has(p.id) && p.id !== exceptId);
  if (!avail.length) return null;
  const hasFlour = lines.some((l) => !isGhee({ slug: l.slug, category: l.category }));
  const hasGhee = lines.some((l) => isGhee({ slug: l.slug, category: l.category }));
  if (hasFlour && !hasGhee) {
    const g = avail.find((p) => isGhee(p));
    if (g) return { product: g, why: L(lang, "Atta to le liya, saath mein desi ghee bhi dekh lein?", "You have atta, would you like to look at our desi ghee too?") };
  }
  if (hasGhee && !hasFlour) {
    const f = avail.find((p) => !isGhee(p) && p.bestseller) ?? avail.find((p) => !isGhee(p));
    if (f) return { product: f, why: L(lang, "Ghee to le liya, ab roti ke liye taaza atta bhi ho jaye?", "You have ghee, how about fresh atta for your rotis?") };
  }
  const best = avail.find((p) => p.bestseller) ?? avail[0];
  return { product: best, why: lines.length ? L(lang, "Aur kuch janab? Yeh bhi bohat pasand kiya jata hai.", "Anything else? This one is a customer favourite.") : L(lang, "Shuru karna ho to yeh dekhein, hamara mashhoor item.", "Not sure where to start? This is one of our bestsellers.") };
}

export const priceLine = (p: Product) => p.variants.map((v) => `${v.size}: ${rs(v.price)}`).join(" · ");

/* ---------------------------------------------------------------- tips (facts from site data only) */
export function tips(lang: Lang, viewing?: Product): string[] {
  const out = [
    L(lang, `Checkout par delivery aap khud chunte hain: Standard ${rs(PRICING.delivery.standard)} (${PRICING.deliveryLabels.standard.eta}) ya Express ${rs(PRICING.delivery.express)} (${PRICING.deliveryLabels.express.eta}).`, `You choose delivery at checkout: Standard ${rs(PRICING.delivery.standard)} (${PRICING.deliveryLabels.standard.eta}) or Express ${rs(PRICING.delivery.express)} (${PRICING.deliveryLabels.express.eta}).`),
    L(lang, `Delivery abhi sirf ${PRICING.cities.join(" aur ")} mein hoti hai.`, `We currently deliver only in ${PRICING.cities.join(" and ")}.`),
    L(lang, "Coupon code ho to Cart ya Checkout page par lagayein.", "Have a coupon code? Apply it on the Cart or Checkout page."),
    L(lang, "Order ke baad apna order ID sambhal kar rakhein, Track Order page par status dekh sakte hain.", "Keep your order ID after ordering; you can follow it on the Track Order page."),
    L(lang, "Pack size badal kar dekhein: har pack ki qeemat alag likhi hai.", "Try different pack sizes: each pack shows its own price."),
  ];
  if (viewing?.storageInstructions) out.unshift(L(lang, `${viewing.name} ko kaise rakhein: ${viewing.storageInstructions}`, `Storing ${viewing.name}: ${viewing.storageInstructions}`));
  return out;
}

/* ---------------------------------------------------------------- ask barkat chacha */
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

export function answer(raw: string, products: Product[], lang: Lang, viewing?: Product): Answer {
  const q = ` ${raw.toLowerCase().trim()} `;
  const u = lang === "en";
  const wa = (msg: string): Answer["link"] => ({ href: `https://wa.me/${BUSINESS.whatsappIntl}?text=${encodeURIComponent(msg)}`, label: L(lang, "WhatsApp par poochein", "Ask on WhatsApp"), external: true });
  const see = (p: Product): Answer["link"] => ({ href: `/shop/${p.slug}`, label: L(lang, "Product dekhein", "View product") });
  const p = findProduct(q, products) ?? (has(q, "is ", "this", "yeh ", "isk", "is ka", "is ki") ? viewing : undefined);

  if (has(q, "track", "status", "kahan hai mera", "order kahan", "mera order", "where is my")) {
    return { text: L(lang, "Apna order ID daal kar status yahan dekh sakte hain.", "Enter your order ID to see its status."), link: { href: "/track", label: L(lang, "Order track karein", "Track order") } };
  }
  if (has(q, "order kaise", "kaise order", "how to order", "how do i order", "place order", "order karna", "mangwa", "buy")) {
    return {
      text: u
        ? "1) Open a product, pick the pack size and quantity, tap Add to cart. 2) Open the basket and go to Checkout. 3) Enter your name, phone and address (Islamabad / Rawalpindi), choose Standard or Express delivery and payment, then Place order. You'll get an order ID to track it."
        : "1) Product kholein, pack size aur quantity chunein, Add to cart dabayein. 2) Basket khol kar Checkout par jayein. 3) Naam, phone aur pata (Islamabad / Rawalpindi) likhein, Standard ya Express delivery aur payment chunein, phir Place order. Aap ko order ID mil jayega jis se track kar sakte hain.",
      link: { href: "/shop", label: L(lang, "Shop par jayein", "Go to shop") },
    };
  }
  if (has(q, "add to cart", "cart mein", "basket mein", "add kaise", "kaise daal", "how to add", "add karun")) {
    return { text: L(lang, "Product page par pack size chunein, + / − se quantity set karein aur 'Add to cart' dabayein. Shop page par har product ke saath bhi add ka button hai.", "On a product page choose the pack size, set the quantity with + / − and tap 'Add to cart'. Each product card in the shop also has an add button.") };
  }
  if (has(q, "payment", "pay ", "cash", "cod", "easypaisa", "jazzcash", "paise kaise", "adaigi")) {
    return { text: L(lang, "Cash on Delivery (parcel milne par cash), ya Easypaisa / JazzCash: is surat mein hamari team aap se rabta karegi.", "Cash on Delivery (pay when the parcel arrives), or Easypaisa / JazzCash, in which case our team will contact you.") };
  }
  if (has(q, "karachi", "lahore", "multan", "faisalabad", "peshawar", "city", "shehar", "area", "kahan deliver", "deliver hota", "kahan tak", "where do you deliver")) {
    return { text: L(lang, `Abhi delivery sirf ${PRICING.cities.join(" aur ")} mein hoti hai.`, `We currently deliver only in ${PRICING.cities.join(" and ")}.`) };
  }
  if (has(q, "free delivery", "free shipping", "muft")) {
    return { text: L(lang, `Free delivery ki koi offer is waqt site par mojood nahi hai. Standard ${rs(PRICING.delivery.standard)}, Express ${rs(PRICING.delivery.express)}.`, `There's no free-delivery offer on the site right now. Standard is ${rs(PRICING.delivery.standard)}, Express ${rs(PRICING.delivery.express)}.`) };
  }
  if (has(q, "delivery", "charges", "charge", "shipping", "kitne din", "kab tak", "kab milega", "how long")) {
    return { text: L(lang, `Standard delivery ${rs(PRICING.delivery.standard)} (${PRICING.deliveryLabels.standard.eta}), Express ${rs(PRICING.delivery.express)} (${PRICING.deliveryLabels.express.eta}). Sirf ${PRICING.cities.join(" aur ")} mein. Checkout par aap khud chunte hain.`, `Standard delivery ${rs(PRICING.delivery.standard)} (${PRICING.deliveryLabels.standard.eta}), Express ${rs(PRICING.delivery.express)} (${PRICING.deliveryLabels.express.eta}). Only in ${PRICING.cities.join(" and ")}. You choose at checkout.`) };
  }
  if (has(q, "contact", "phone", "number", "whatsapp", "rabta", "email", "address", "pata")) {
    return { text: `WhatsApp / phone: ${BUSINESS.phoneDisplay}. Email: ${BUSINESS.email}. ${L(lang, "Pata", "Address")}: ${BUSINESS.address}.`, link: wa("Assalam-o-Alaikum!") };
  }
  if (has(q, "return", "refund", "wapas", "exchange", "badal")) {
    return { text: L(lang, "Wapsi aur refund ki tafseel hamari policy mein likhi hai.", "Returns and refunds are explained in our policies."), link: { href: "/policies", label: L(lang, "Policies dekhein", "View policies") } };
  }

  if (p) {
    if (has(q, "size", "pack", "kg", "weight", "wazan", "gram")) return { text: L(lang, `${p.name} in packs mein milta hai: ${priceLine(p)}.`, `${p.name} comes in: ${priceLine(p)}.`), link: see(p) };
    if (has(q, "price", "qeemat", "keemat", "rate", "kitne ka", "kitne ki", "kitna", "cost", "paise", "how much")) return { text: `${p.name}: ${priceLine(p)}.`, link: see(p) };
    if (has(q, "ingredient", "kis cheez", "kya hai", "mein kya", "banta", "made of")) return { text: `${p.name}: ${p.ingredients || p.description}`, link: see(p) };
    if (has(q, "shelf", "kab tak chale", "expiry", "kharab", "last")) return p.shelfLife ? { text: `${p.name}: ${p.shelfLife}.`, link: see(p) } : { text: L(lang, "Is ki shelf life mere paas likhi hui nahi hai.", "I don't have its shelf life written down."), link: wa(`${p.name} shelf life?`) };
    if (has(q, "store", "rakh", "sambhal", "storage")) return p.storageInstructions ? { text: p.storageInstructions, link: see(p) } : { text: L(lang, "Storage ki hidayat mere paas likhi hui nahi hai.", "I don't have storage instructions for it."), link: wa(`${p.name} storage?`) };
    if (has(q, "use", "istemal", "kaise", "roti", "goondh", "gundh")) return { text: p.howToUse || p.description, link: see(p) };
    return { text: `${p.name}: ${p.description} ${L(lang, "Qeemat", "Price")}: ${priceLine(p)}.`, link: see(p) };
  }

  if (has(q, "size", "pack", "kg", "weight")) {
    return { text: products.map((x) => `${x.name}: ${x.variants.map((v) => v.size).join(", ")}`).join("\n"), link: { href: "/shop", label: L(lang, "Saare products", "All products") } };
  }
  if (has(q, "price", "qeemat", "keemat", "rate", "kitne", "how much")) {
    return { text: products.map((x) => `${x.name}: ${priceLine(x)}`).join("\n"), link: { href: "/shop", label: L(lang, "Saare products", "All products") } };
  }
  if (has(q, "kaun sa", "konsa", "best", "suggest", "recommend", "kya loon", "kya lun", "which")) {
    const b = products.filter((x) => x.bestseller).map((x) => x.name);
    return { text: b.length ? L(lang, `Hamare bestsellers: ${b.join(", ")}. Har aik ki tafseel product page par hai.`, `Our bestsellers: ${b.join(", ")}. Details are on each product page.`) : L(lang, "Saare products shop mein dekhein.", "See all products in the shop."), link: { href: "/shop", label: L(lang, "Shop dekhein", "Open shop") } };
  }
  if (has(q, "salam", "hello", "hi ", "aoa", "assalam")) return { text: L(lang, "Wa Alaikum Assalam janab! Batayein, kya madad karun? Qeemat, pack size, delivery, order kaise karein, kuch bhi poochein.", "Wa Alaikum Assalam! How can I help? Ask about prices, pack sizes, delivery or how to order.") };

  return { text: L(lang, "Is ka pakka jawab mere paas nahi hai, aur main andaza laga kar galat nahi bataunga. Hamari team WhatsApp par bata degi.", "I don't have a confirmed answer for that, and I won't guess. Our team can help on WhatsApp."), link: wa(raw) };
}

export const quickQuestions = (lang: Lang) =>
  lang === "en"
    ? ["How much is delivery?", "Where do you deliver?", "How do I order?", "Desi ghee pack sizes?", "How do I pay?", "Where is my order?"]
    : ["Delivery kitne ki hai?", "Kahan deliver hota hai?", "Order kaise karein?", "Desi ghee ke pack size?", "Payment kaise hogi?", "Mera order kahan hai?"];
