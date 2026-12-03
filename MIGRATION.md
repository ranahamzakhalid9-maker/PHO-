# Pure Harvest: migration plan and notes

## 1. Source of truth (verbatim from pure-harvest-online-store.vercel.app)
| # | Product | Category | Variants (price / original) |
|---|---|---|---|
| 1 | Premium Desi Wheat Flour | Flour & Atta | 5 kg Rs 1,000 / 1,150 · 10 kg Rs 2,000 / 2,300 |
| 2 | Desi White Wheat Flour | Flour & Atta | 5 kg 900 / 1,050 · 10 kg 1,800 / 2,100 |
| 3 | Stone Grounded Wheat Flour | Flour & Atta | 5 kg 1,150 / 1,300 · 10 kg 2,300 / 2,600 |
| 4 | Brown & White Mixed Wheat Flour | Flour & Atta | 5 kg 950 / 1,100 · 10 kg 1,900 / 2,200 |
| 5 | Premium Multigrain Flour | Flour & Atta | 5 kg 2,000 / 2,300 · 10 kg 4,000 / 4,600 |
| 6 | Premium Desi Ghee | Organic Desi Ghee | 250 gm 1,000 / 1,200 · 500 gm 2,000 / 2,400 · 1 kg 4,000 / 4,800 |

The products, descriptions, prices, variants, delivery fees (Standard Rs 150, Express Rs 250), cities (Islamabad and Rawalpindi), coupons (WELCOME10 and PUREHARVEST, 10% each), contact details, FAQ and testimonials were all copied unchanged into `src/data/`. The original product images are kept and optimised as WebP in `public/images/products/`.

## 2. What the old site used
The old site was a Vite/React single-page app. Its catalog was hard-coded in the JavaScript bundle. Firebase project `pureharvest-online-store` holds the Firestore `orders` collection (document ID = order ID without `#`). Order notifications went to n8n webhooks. The CRM app `pure-harvest-managment.vercel.app` reads `orders`.

## 2b. Firebase project
The new storefront uses Firebase project **`pho-840f1`**. The legacy site and the CRM (`pure-harvest-managment`) still use `pureharvest-online-store`, so **the CRM will not see orders placed on the new site** until it is pointed at `pho-840f1` too (or the storefront is switched back via the `NEXT_PUBLIC_FIREBASE_*` env vars).

## 3. Data plan: nothing is overwritten
- **Your Firestore `products` collection belongs to the management app (inventory: SKU, stock, purchase price).** The storefront never reads or writes it. The shop catalog lives in its own collections: `storeProducts`, `storeCategories`, `storeCoupons` and `storeSettings`.
- The new site **does not write to your database automatically**. If those store collections are empty, the store shows the built-in original catalog.
- Admin → **Data setup → Import original catalog** copies the catalog into Firestore. It runs only after you confirm, it **skips any collection that already has documents**, and it never touches `orders`.
- Orders use the same collection, ID format (`#PHO-YYYY-XXXXXXXX`), field names and n8n payload as before, so the CRM and n8n keep working. The new fields are additions only: `couponCode`, `userId`, `paymentStatus`, `publicTracking` and `statusHistory`.

## 4. Missing or unverified information (not guessed)
- Product `rating` / `reviewsCount` values exist in the old data but are unverified, so they are **not displayed**. No reviews were invented.
- The 3 testimonials are reproduced from the live site; their source can't be verified.
- The "7-Day Return Guarantee" has no written terms, so the policy page asks customers to contact the team.
- No social-media links were found; only WhatsApp is shown.
- A honey review on the old product page was a leftover template and was excluded. Extra phone numbers found in the bundle were demo data and were ignored.
- Card payments: no payment gateway exists, so card is shown as "not available yet". Easypaisa/JazzCash orders are saved as `awaiting_wallet_payment`, and your team contacts the customer. Payment success is never shown unless it actually happened.

## 5. Security (action needed)
- Inventory `products` currently appears publicly readable (it includes purchase prices); the proposed rules make it admin-only.
- The old site let any visitor's browser read all orders (customer names, phones, addresses).
- The new `firestore.rules` / `storage.rules` are **proposed, not deployed**. They were tested on the emulator: tampered totals, delivery fees, statuses and discounts are rejected, guests can't list orders, non-admins can't edit the catalog, and nobody can make themselves an admin.
- **Before deploying them**, make sure the CRM app signs in with an account listed in `admins/{uid}`, otherwise it will lose access to orders. Then run:
  ```
  npx firebase deploy --only firestore:rules,firestore:indexes,storage --project pureharvest-online-store
  ```
- Admin access: create a document `admins/{yourUid}` in the Firebase console (find the UID under Authentication → Users).
- Recommended later: a Cloud Function that re-checks prices against `products`. The rules already validate totals and delivery fees and cap discounts.

## 6. Deploy (Vercel)
- Set `NEXT_PUBLIC_SITE_URL` to your domain. The Firebase web config defaults to your existing project; it can be overridden with `NEXT_PUBLIC_FIREBASE_*`.
- **Do not** set `NEXT_PUBLIC_USE_FIREBASE_EMULATOR` or `NEXT_PUBLIC_DISABLE_N8N` in production. These are local testing switches in `.env.local`, which is not committed.
- Enable Email/Password and Google sign-in in Firebase Authentication. Add your domain to the authorised domains.

## 7. QA performed
- Full end-to-end test on the Firebase emulator: admin import; product edit (prices unchanged); signed-in and guest checkout (Rs 1,000 + 150 = 1,150 stored correctly); live status update reaching the customer; order history; non-admin blocked from `/admin`.
- 16 security-rule probes.
- Production build and lint pass (0 errors).
- 22 pages × desktop/mobile: no broken images, no hydration errors, no horizontal overflow; 45 internal links OK.

## 8. Credits and licences
- 21st.dev: Magnetic Button (Hirael, MIT) and Wordmark Reveal Footer (dhxwhy).
- React Bits (MIT + Commons Clause, allowed for use in websites): SplitText, ScrollVelocity, CircularText, SpotlightCard, TiltedCard, ScrollReveal, ShinyText, BlurText. Attribution headers are kept.
- 3D: the packaging is built in code and wrapped with your real pack artwork. The site labels it a "3D preview of the packaging", not a scanned model. Reduced-motion users and devices without WebGL get static images.
