# Pure Harvest Organic storefront

Next.js 15 · React 19 · Tailwind v4 · Three.js / React Three Fiber / Drei · GSAP ScrollTrigger · Motion · Lenis · Firebase.

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

Local testing without touching production data:
```bash
npx firebase emulators:start --project pureharvest-online-store --only auth,firestore,storage
# .env.local: NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true and NEXT_PUBLIC_DISABLE_N8N=true
```

- Store: `/`, `/shop`, `/shop/[slug]`, `/categories`, `/cart`, `/checkout`, `/order/[id]`, `/track`, `/wishlist`, `/account`, `/about`, `/contact`, `/faq`, `/policies`
- Admin: `/admin` (requires a Firestore `admins/{uid}` document)

Read **MIGRATION.md** before deploying (data plan, security rules, environment variables).
