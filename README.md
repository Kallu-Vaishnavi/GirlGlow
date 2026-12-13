# GirlGlow — Wear Your Own Story

A contemporary, editorial-grade women's fashion e-commerce storefront built with React, TypeScript, Vite, Framer Motion, and Lucide Icons.

© 2026 GirlGlow. All Rights Reserved to Kallu Vaishnavi.

---

## Brand & Luxury Colour Architecture (`Lavender × Pearl × Blush × Black × Sage`)

- **Brand Name:** GIRLGLOW
- **Tagline:** Wear Your Own Story.
- **Signature Design Tokens (`src/styles/tokens.css`):**
  - **Lavender (Signature Brand Identity):** Light Lavender (`#E9E1F2`), Lavender Mist (`#D8C9E8`), Soft Lilac (`#C7B4DD`), Deep Lavender (`#89749F`)
  - **White (Clean Luxury Foundation):** Pure White (`#FFFFFF`), Porcelain (`#FCFAFD`), Pearl White (`#F5F1F7`), Soft Ivory (`#F8F5F0`)
  - **Pink (Feminine Elegance):** Baby Pink (`#F6DDE5`), Blush Pink (`#EBC2D0`), Dusty Rose (`#CC98AA`), Rosewood (`#956273`)
  - **Black (Luxury Contrast):** Pure Black (`#111111`), Soft Black (`#242126`), Charcoal (`#353139`), Graphite (`#514B54`)
  - **Green (Sophisticated Natural Accent):** Pale Sage (`#DCE5D8`), Soft Sage (`#B8C8B1`), Eucalyptus (`#8FA58C`), Deep Forest Green (`#344C3C`)
  - **Page-Specific Colour Identities (`data-page-theme`):** Distinct theme tokens applied per category (`western-wear`, `ethnic-wear`, `dresses`, `tops`, `denim`, `accessories`).
- **7-Level iOS Liquid Glass Material System (`src/styles/materials.css`):**
  - **1. Ultra Clear Glass (`.glass-ultra-clear`):** High-transparency surface (`blur(10px) saturate(120%)`) for header resting state, chips, and light overlays.
  - **2. Pearl Glass (`.glass-pearl` / `.glass-base`):** Pearl-white translucent surface with soft lavender undertones for filter rails, PDP info panels, checkout/account/admin cards.
  - **3. Lavender Glass (`.glass-lavender`):** Signature lavender translucency for promo notices, checkout progress pills, selected colour pills, and order status tags.
  - **4. Blush Glass (`.glass-blush`):** Soft pink glass for active wishlist controls, discount pills, and selected KPI cards.
  - **5. Dark Glass (`.glass-dark` / `.glass-dark-editorial`):** Deep charcoal glass for the cinematic intro, announcement bar, dark editorial badges, and toast alerts.
  - **6. Sage Glass (`.glass-sage`):** Muted sage glass for unlocked complimentary shipping bars and natural highlights.
  - **7. Floating Glass (`.glass-floating` + `.glass-elevated`, `.glass-translucent`, `.glass-modal`):** Layered specular-edge surfaces for scrolled sticky navigation, sticky PDP purchase dock, quick-view actions, drawers, and floating bag/order summaries, with `@supports not (backdrop-filter)` and `prefers-reduced-transparency` fallbacks.
- **Typography:** Cormorant Garamond (editorial headlines) paired with Plus Jakarta Sans (navigation, pricing, and UI controls), enhanced with masked `KineticText` reveals.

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

## Key Features & V12 Commerce Architecture

- **Complete Multi-Route Storefront (`src/App.tsx`):**
  - **Discovery & Merchandising:** Home (`/`), All Collections (`/shop`), New Arrivals (`/new-arrivals`), six Category pages (`/category/:slug` with 50 SKUs each = 300 total SKUs), Product Details (`/product/:productId` with fullscreen zoom lightbox, Quick View, Compare toggle, Complete-the-Look, and Recently Viewed), Search (`/search` with recent search history), Wishlist (`/wishlist`), and Side-by-Side Comparison (`/compare` with route-scoped floating `<CompareBar />`).
  - **Cart, Validated 4-Step Checkout & Confirmation (`src/pages/Cart/CartPage.tsx`, `src/pages/Checkout/CheckoutPage.tsx`, `src/pages/OrderSuccess/OrderSuccessPage.tsx`):** Integer-paise currency calculation (`src/utils/format.ts`), validated Indian phone & 6-digit PIN delivery capture, honest COD vs Simulated payment selection without collecting raw card/CVV/UPI PIN credentials, coupon validation (`GLOW10`, `WELCOME15`, `FREESHIP`), persisted `girlglow_orders_v2` storage prior to clearing the bag, and dedicated `/order-success/:orderId` summary.
  - **Order Tracking & Self-Service (`src/pages/Orders/TrackOrderPage.tsx`, `OrdersPage.tsx`, `OrderDetailsPage.tsx`):** Interactive `/track-order/:orderId` 12-status milestone timeline synced with local Checkout and Admin updates, plus `/account/orders/:orderId` supporting customer Cancellation (`Placed`/`Confirmed`/`Processing`/`Packed`) and Return Requests (`Delivered`).
  - **Isolated Merchandising Admin Suite (`src/pages/Admin/AdminLoginPage.tsx`, `src/pages/Admin/AdminPage.tsx`):** Separate admin digest session (`admin@girlglow.in` / `AtelierAdmin@2026` stored in `sessionStorage`), 9 management tabs (`Dashboard`, `Orders`, `Products`, `Categories`, `Customers`, `Returns`, `Coupons`, `Reports & Activity`, `Settings`), live storefront overrides (price, stock, visibility, categories, coupons), real browser-derived KPIs (zero fabricated revenue), JSON export/import, and local state reset, plus `NotFoundPage` (`*`) recovery and corrupted-storage recovery (`src/utils/storage.ts`).
- **Customer Account, Sign In, Registration & Recovery (`src/pages/Auth/AuthPage.tsx`, `src/pages/Account/AccountPage.tsx`, `src/utils/auth.ts`):**
  - Dedicated two-panel editorial Sign In (`/login`), Registration (`/register`), and Password Recovery (`/forgot-password`) pages integrated cleanly into the GirlGlow Pearl/Lavender Glass system with mobile-first responsive geometry.
  - Full client-side validation (`Email`, `Password` show/hide toggle, 4-level password strength indicator, password confirmation, Terms acceptance, duplicate-submit locking, accessible `role="alert"` inline feedback, and preserved inputs on failure).
  - Non-plaintext credential digest checks (`src/utils/auth.ts`) with showcase customer preview (`ananya.rao@girlglow.in` / `Glow@2026`), honest offline recovery disclosure, and protected `/account` redirect to `/login` when signed out.
- **8-Stage Cinematic Intro (`src/components/IntroSplash/IntroSplash.tsx`):** Pure black (`#111111`) backdrop, ambient lavender + blush pink + sage reflections, `glass-dark-editorial` surface, masked `GIRLGLOW` wordmark reveal, staggered tagline, diagonal light sweep, skip button / `Escape`, and automatic `prefers-reduced-motion` bypass.
- **Motion Layers (`src/motion/` & `src/components/Motion/`):**
  - Centralized `MOTION_EASE` & `MOTION_DURATION` tokens, desktop `AmbientSilkCanvas` (`IntersectionObserver` paused offscreen), hero parallax & sticky editorial Brand Story storytelling, Desktop Mega Menu (`?sub=...`), mobile bottom-sheet drawers (`env(safe-area-inset-bottom)` + `viewport-fit=cover`), `MobileTabBar`, `SizeGuideModal` (with `IN` / `CM` unit toggle), `ConfirmDialog`, unified `Button` architecture, and lazy-loaded routes with `ProductSkeletonGrid` + `ErrorBoundary`.
- **SEO & Structured Data (`src/components/Seo/SeoHead.tsx`):** Per-route document titles, meta descriptions, Open Graph metadata, canonical URLs, and JSON-LD (`Organization` and `Product` schema).

---

## Latest Verification Report (Google Chrome & Microsoft Edge)

Tested against the production build (`npx.cmd tsc --noEmit` + `npm.cmd run build` + `vite preview`):

- **TypeScript & Build Verification:** `npx.cmd tsc --noEmit` and `tsc -b && vite build` passed cleanly (`2173` modules transformed, code-split chunks, zero TypeScript errors).
- **Functional Storefront, Checkout, Admin & Failure Recovery Audit (`v12_qa.mjs` in Headless Chrome):**
  - Verified `300` total SKUs on `/shop` (`50` per category across `western-wear`, `ethnic-wear`, `dresses`, `tops`, `denim`, `accessories`), `0` broken images, PDP fullscreen gallery lightbox, side-by-side `/compare` table (`8` attribute rows), Checkout invalid Indian PIN rejection -> valid COD order creation (`GG-175615` with `GLOW10`), persistence after page reload, `/admin` auth redirect (`/admin/login`), Admin `Shipped` status update synced live to `/track-order/:orderId`, Admin product override (`GG-WW-001` set to `0` stock -> PDP displays `Out of Stock` -> restored), Customer Return Request (`Return Requested`), `404` route handling, missing order recovery, and corrupted `localStorage` JSON recovery.
- **Google Chrome (`12` Viewports: `320px`, `360px`, `375px`, `390px`, `414px`, `480px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`, `2560px` on `/`, `/login`, `/track-order`):**
  - Passed: `0` horizontal overflow issues, `0` runtime JS exceptions.
- **Microsoft Edge (`4` Viewports: `320px`, `375px`, `768px`, `1440px` on `/`, `/login`, `/track-order`):**
  - Passed: `0` horizontal overflow issues, `0` runtime JS exceptions.
- **Unverified Browsers:** Firefox and Safari were not installed in this Windows test environment.

---

## Known Limitations (Frontend-Only Architecture)

- **No Backend Database, Auth Provider, Payment Gateway, or Courier API:** Catalogue data (`src/data/products.ts`) is static TypeScript data merged with optional browser overrides. Cart, wishlist, member profile details, orders (`girlglow_orders_v2`), activity logs, and coupons persist strictly in browser storage (`localStorage` / `sessionStorage`); credentials are checked locally by digest without a live server. Checkout does not charge cards/UPI, password recovery does not send emails, and order tracking reflects local browser state only.
- **Storefront Analytics & Metrics:** Admin dashboard totals and customer counts compute strictly from real local browser orders (zero fabricated revenue or baseline fake orders).
- **Representative Photography Labeling:** Where multiple SKU editions share a curated studio photograph, cards and product detail pages transparently label the image as `"Representative studio view"`.
- **Image Credits:** Bespoke hero, editorial banners, and primary studio lookbook photography generated for GirlGlow; additional category-matched fashion photography sourced from Pexels (free Pexels License) and stored locally as optimized WebP files in `src/assets/images/`.
