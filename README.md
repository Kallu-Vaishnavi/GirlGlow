# GirlGlow — Wear Your Own Story

A contemporary, editorial-grade women's fashion e-commerce storefront built with React, TypeScript, Vite, Framer Motion, and Lucide Icons.

© 2026 GirlGlow. All Rights Reserved to Kallu Vaishnavi.

---

## Brand & Design Direction

- **Brand Name:** GIRLGLOW
- **Tagline:** Wear Your Own Story.
- **Colour Palette:**
  - Primary: Pearl Ivory (`#F8F5F0`), Warm Champagne (`#E8DCCB`), Soft Blush (`#E9C8CB`)
  - Secondary: Muted Lavender (`#C9B9DA`), Sage (`#AAB5A0`), Walnut Brown (`#705747`)
  - Typography: Deep Charcoal (`#252323`), Warm Grey (`#817B76`)
- **Typography:** Cormorant Garamond (editorial headings) paired with Plus Jakarta Sans (clean UI & pricing).

---

## Windows Installation & Running Locally (CMD / PowerShell)

> **PowerShell Execution Policy Note:** If Windows PowerShell blocks `npm.ps1` (`about_Execution_Policies`), run the commands in Windows Command Prompt (`cmd.exe`) or use `npm.cmd` in PowerShell.

```cmd
cd girlsglow
npm.cmd install
npm.cmd run dev
```

For a production build and local preview:

```cmd
npm.cmd run build
npm.cmd run preview
```

---

## Architecture Highlights

- **6 Distinct Categories (300 Total SKUs, 50 per Category):**
  - Western Wear, Ethnic Wear, Dresses, Tops, Denim, and Accessories.
  - Every product includes unique `id`, unique `sku`, subcategory, style, colour swatches, INR pricing, automatic discount calculation, stock count, and editorial descriptions.
- **Centralized Motion Design System (`src/motion/tokens.ts`, `src/motion/variants.ts`):**
  - Unified Apple-inspired precision easing (`[0.22, 1, 0.36, 1]` and `[0.16, 1, 0.3, 1]`), 4-stage cinematic intro splash, desktop hero parallax, desktop category mega-menu, scroll-locked accessible modals/drawers, crossfade product galleries, route transitions, skeleton loaders, and `prefers-reduced-motion: reduce` support.
- **Code Splitting & Error Recovery:**
  - Secondary routes are lazy-loaded via `React.lazy` + `Suspense` (`ProductSkeletonGrid`) and guarded by `ErrorBoundary`.
- **SEO & Structured Data (`src/components/Seo/SeoHead.tsx`):**
  - Per-route document titles, meta descriptions, Open Graph tags, canonical links, and JSON-LD (`Organization` and `Product` schema).

---

## Responsive & Cross-Browser Testing Report

Tested against the production build (`npm.cmd run build` + `vite preview`) in **Google Chrome** and **Microsoft Edge** (headless):

- **Google Chrome (10 Viewports: `320px`, `375px`, `425px`, `600px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`, `2560px`):**
  - Horizontal overflow (`scrollWidth > innerWidth`): `0` issues across all 10 viewports.
  - Broken images (`naturalWidth === 0`): `0` issues across tested pages.
  - Runtime JS exceptions: `0`.
- **Microsoft Edge (`320px`, `375px`, `768px`, `1440px`):**
  - Horizontal overflow: `0` issues.
  - Western Wear category rendered `50` product cards cleanly; `0` runtime JS exceptions.
- **Browsers Not Tested Locally:** Firefox and Safari were not installed in this Windows test environment.

---

## Functional Testing Report

- **Production Build:** `tsc -b && vite build` completed in `10.16s` (`2151` modules, code-split route chunks, zero TypeScript errors).
- **Catalogue Integrity:** `300` unique IDs & SKUs (`50` per category), `0` price/discount formula mismatches.
- **Verified Flows:**
  - 4-stage Intro Splash renders on first session visit and auto-dismisses cleanly (`true`), and is skipped when `prefers-reduced-motion: reduce` is active (`true`).
  - Desktop Mega Menu opens on category hover (`true`).
  - Quick View modal locks body scroll on open (`true`) and restores scroll on `Escape` (`true`).
  - PDP displays unique SKU (`GG-EW-001-SKU`), sample rating label, enforces size selection before adding, and shows `"Added to Bag"` button confirmation.
  - Live search (`Anarkali`), category sorting (`Price: Low to High`), coupon `GLOW10` calculation, demo checkout order creation, `localStorage` persistence, and per-route SEO/JSON-LD verified.

---

## Known Limitations (Frontend-Only Demonstration)

- **No Backend / Database:** Catalogue data (`src/data/products.ts`) is static TypeScript data; cart, wishlist, demo profile, saved addresses, and demo orders persist only in browser `localStorage`.
- **Simulated Authentication, Checkout & Admin:** Sign-in/logout, checkout payment options, delivery/return placeholders, sample ratings, and the Admin Overview are frontend-only demonstrations—no real payments or authentication occur.
- **Representative Photography Labeling:** Where multiple SKU editions share a curated studio photograph, cards and product detail pages transparently label the image as `"Representative studio view"`.
- **Image Credits:** Bespoke hero, editorial banners, and primary studio lookbook photography generated for GirlGlow; additional category-matched fashion photography sourced from Pexels (free Pexels License) and stored locally as optimized WebP files in `src/assets/images/`.
