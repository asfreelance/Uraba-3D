## Project rules

- Catalog, prices and business rules live in `src/lib/catalog.ts`, `src/lib/pricing.ts` and `src/lib/site.ts`; components never hard-code prices, rates or the WhatsApp number. Why: one place to update business values.
- Prices are stored in COP; USD is display-only via `formatPrice`. Why: the charge is always in pesos.
- Orders and quotes are saved by server functions (`src/lib/orders.functions.ts`) that recompute totals from the catalog; tables have RLS with no public policies. Why: never trust browser totals, never expose customer data.
- Three.js scenes live in `src/components/three/`, are loaded with `React.lazy` inside `<ClientOnly>`, and set `data-scene-ready` once drawn. Why: SSR cannot render a canvas and checks wait on that signal.
- Cart, currency and theme come from `useStore()` (`src/lib/store.tsx`), which reads browser storage only after mount. Why: avoids hydration mismatches.
- Colors use the tokens in `src/styles.css` (ink, bone, lime); night mode is the default (`<html class="dark">`), white bands use `bg-bone text-ink`; no red/black slider look. Why: owner wants dark + lime + white and no resemblance to urafit.co.
- Page sections stay transparent or translucent unless they are a deliberate band, so the fixed `InteractiveBackground` canvas shows through. Why: the animated backdrop is a requested feature.
- Checkout rules (field checks, phone confirmation, city-in-department, coupon) live in `validateOrder` (`src/lib/orders.schema.ts`) and `orderTotal` (`src/lib/pricing.ts`), used by both the cart page and the order server function. Why: the browser and the server must agree on what is valid and what is charged.
- Reviews are sample data in `src/lib/reviews.ts` and guarantees in `GUARANTEES` (`src/lib/site.ts`); components read ratings through `ratingOf`. Why: one place to swap in real reviews and the owner's guarantee terms.
- Strips that move on their own (e.g. `ReviewsMarquee`) keep a visible pause button and start only after checking `prefers-reduced-motion`. Why: touch and keyboard visitors cannot pause on hover.
- The home price estimator computes with `estimatePrice` (`src/lib/pricing.ts`) from `ESTIMATE`, `FINISHES` and `MATERIALS` (`src/lib/catalog.ts`); gallery stories live in `src/lib/gallery.ts`. Why: estimator rates and sample stories are business values the owner will replace.
