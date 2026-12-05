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

/* ---------------------------------------------------------------- reactions
 * Bubbles are short compliments only (one line). Numbers and details live in the panel.
 * Text only: the recorded voice lines live in lib/barkatVoice.
 */
export type ReactionKind = "add" | "inc" | "dec" | "remove" | "empty" | "multi" | "view" | "variant" | "qty" | "cart";
export type ClipKey = "greet" | "view" | "variant" | "inc" | "add" | "multi" | "dec" | "remove" | "empty" | "cart" | "order";
export type Line = { pose: Pose; text: string; clip: ClipKey };

const LINES: Record<ClipKey, { pose: Pose; ur: string; en: string }> = {
  greet: { pose: "wave", ur: "Assalam-o-Alaikum janab! Khush aamdeed!", en: "Assalam-o-Alaikum! Welcome!" },
  view: { pose: "wave", ur: "Wah janab! Bohat achha intikhab kiya hai!", en: "Wonderful! Excellent choice!" },
  variant: { pose: "thumbs", ur: "Wah, kya baat hai janab!", en: "Nice pick, dear!" },
  inc: { pose: "thumbs", ur: "Janab, ghar ka stock achha hona chahiye!", en: "A well-stocked home is a happy home!" },
  add: { pose: "celebrate", ur: "Wah ji wah! Basket mein barkat aa gayi!", en: "Wonderful! Your basket is filled with blessings!" },
  multi: { pose: "thumbs", ur: "Janab, aapki shopping achhi ja rahi hai!", en: "Your shopping is going great!" },
  dec: { pose: "think", ur: "Koi baat nahi janab!", en: "No problem at all!" },
  remove: { pose: "ohno", ur: "Koi baat nahi janab, apni pasand se shopping karein.", en: "No problem, shop the way you like." },
  empty: { pose: "ohno", ur: "Janab, aapki basket abhi khaali hai! Chaliye, kuch pasand karte hain.", en: "Your basket is empty! Let's find something you like." },
  cart: { pose: "thumbs", ur: "Bohat khoob janab, bari achhi basket banayi hai!", en: "Lovely! You've put together a great basket." },
  order: { pose: "celebrate", ur: "Mubarak ho janab! Pure Harvest Organics ka shukriya!", en: "Congratulations! Thank you for choosing Pure Harvest Organics!" },
};

const KIND_CLIP: Record<ReactionKind, ClipKey | null> = { view: "view", variant: "variant", qty: "inc", add: "add", multi: "multi", inc: "inc", dec: "dec", remove: "remove", empty: "empty", cart: "cart" };

export function line(key: ClipKey, lang: Lang): Line {
  const l = LINES[key];
  return { pose: l.pose, text: lang === "en" ? l.en : l.ur, clip: key };
}

export function reaction(kind: ReactionKind, lang: Lang): Line | null {
  const k = KIND_CLIP[kind];
  return k ? line(k, lang) : null;
}

/** The order compliment, with the real order number from the confirmed order. */
export function orderCelebration(lang: Lang, orderId?: string): Line {
  const l = line("order", lang);
  if (!orderId) return l;
  return { ...l, text: lang === "en" ? `Congratulations! Order ${orderId} is booked. Thank you!` : `Mubarak ho janab! Order ${orderId} book ho gaya. Shukriya!` };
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

/* ---------------------------------------------------------------- suggestions */
// by product, not category: "Oils, Ghee & Sweeteners" also holds oils and gurr
const isGhee = (p: { slug: string }) => p.slug.includes("ghee");
// atta: the wheat / multigrain flours and the other attas (barley, maize, millet, gluten free)
const isAtta = (p: { slug: string }) => /wheat-flour|multigrain|atta|gluten-free-flour/.test(p.slug);

/** One product from the real inventory that isn't in the basket yet. */
export function recommend(products: Product[], lines: CartLine[], lang: Lang, exceptId?: string): { product: Product; why: string } | null {
  const live = products.filter((p) => p.inStock !== false && p.active !== false && p.variants?.length);
  const inCart = new Set(lines.map((l) => l.productId));
  const avail = live.filter((p) => !inCart.has(p.id) && p.id !== exceptId);
  if (!avail.length) return null;
  const hasFlour = lines.some((l) => isAtta(l));
  const hasGhee = lines.some((l) => isGhee(l));
  if (hasFlour && !hasGhee) {
    const g = avail.find((p) => isGhee(p));
    if (g) return { product: g, why: L(lang, "Atta to le liya, saath mein desi ghee bhi dekh lein?", "You have atta, would you like to look at our desi ghee too?") };
  }
  if (hasGhee && !hasFlour) {
    const f = avail.find((p) => isAtta(p) && p.bestseller) ?? avail.find((p) => isAtta(p));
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
    [["brown sugar", "shakkar"], (p) => p.slug.includes("brown-sugar")],
    [["besan", "chickpea"], (p) => p.slug.includes("besan")],
    [["daliya", "dalia", "porridge"], (p) => p.slug.includes("daliya")],
    [["jau", "barley"], (p) => p.slug.includes("jau-atta")],
    [["makai", "maize", "corn"], (p) => p.slug.includes("makai")],
    [["bajra", "millet"], (p) => p.slug.includes("bajra")],
    [["gluten"], (p) => p.slug.includes("gluten")],
    [["mong chilka", "moong chilka"], (p) => p.slug.includes("mong-chilka")],
    [["mong", "moong"], (p) => p.slug === "premium-daal-mong"],
    [["sabat masar", "sabut masoor"], (p) => p.slug.includes("sabat-masar")],
    [["masoor"], (p) => p.slug.includes("daal-masoor")],
    [["chana"], (p) => p.slug.includes("daal-chana")],
    [["mash", "maash", "urad"], (p) => p.slug.includes("daal-mash")],
    [["rice", "chawal"], (p) => p.slug.includes("rice")],
    [["canola"], (p) => p.slug.includes("canola")],
    [["mustard", "sarson"], (p) => p.slug.includes("mustard")],
    [["gurr", "gur ", "gurh"], (p) => p.slug.includes("gurr")],
    [["haldi", "turmeric"], (p) => p.slug.includes("turmeric")],
    [["alsi", "flax"], (p) => p.slug.includes("alsi")],
    [["mirch", "chilli", "chili"], (p) => p.slug.includes("chilli")],
    [["garam masala"], (p) => p.slug.includes("garam-masala")],
    [["dhania", "coriander"], (p) => p.slug.includes("coriander")],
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

/** which recorded suggestion fits the current suggestion: atta in the basket → ghee, ghee → atta, else none */
export function suggestionVoice(products: Product[], lines: CartLine[], lang: Lang, exceptId?: string): "suggestGhee" | "suggestAtta" | null {
  const r = recommend(products, lines, lang, exceptId);
  if (!r) return null;
  const hasFlour = lines.some((l) => isAtta(l));
  const hasGhee = lines.some((l) => isGhee(l));
  if (hasFlour && !hasGhee && isGhee(r.product)) return "suggestGhee";
  if (hasGhee && !hasFlour && isAtta(r.product)) return "suggestAtta";
  return null;
}
