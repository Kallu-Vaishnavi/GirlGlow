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
- **6-Level Liquid Glass Material System (`src/styles/materials.css`):**
  - `glass-base`, `glass-elevated`, `glass-floating`, `glass-translucent`, `glass-modal`, and `glass-dark-editorial` with subtle lavender-tinted translucency, pearl-white surfaces, soft blush reflections, and mobile-optimized backdrop blur.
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

## Key Features & Motion Architecture

- **8-Stage Cinematic Intro (`src/components/IntroSplash/IntroSplash.tsx`):** Pure black (`#111111`) backdrop, ambient lavender + blush pink + sage reflections, `glass-dark-editorial` surface, masked `GIRLGLOW` wordmark reveal, staggered tagline, diagonal light sweep, skip button / `Escape`, and automatic `prefers-reduced-motion` bypass.
- **6 Distinct Categories (300 Total SKUs, 50 per Category):** Western Wear, Ethnic Wear, Dresses, Tops, Denim, and Accessories—each with unique `id`, unique `sku`, subcategory filters, sorting, and curated local WebP photography.
- **Motion Layers (`src/motion/` & `src/components/Motion/`):**
  - Centralized `MOTION_EASE` & `MOTION_DURATION` tokens.
  - Desktop-only `AmbientSilkCanvas` (pauses offscreen via `IntersectionObserver`, disabled on mobile and reduced motion).
  - Desktop hero parallax + sticky editorial Brand Story storytelling.
  - Desktop Mega Menu with subcategory deep-linking (`?sub=...`), mobile bottom-sheet Quick View & Filter sheets (`env(safe-area-inset-bottom)` + `viewport-fit=cover`), floating iOS-style mobile bottom tab bar (`MobileTabBar.tsx`), desktop shared-element `layoutId` navigation indicator, scroll-locked accessible modals (`SizeGuideModal.tsx`, `ConfirmDialog.tsx`), animated `ToggleSwitch`, unified 9-variant `Button` system (`src/components/Buttons/Button.tsx`), `Copy GLOW10` feedback pill, crossfade PDP galleries, and lazy-loaded routes with `ProductSkeletonGrid` + `ErrorBoundary`.
- **SEO & Structured Data (`src/components/Seo/SeoHead.tsx`):** Per-route document titles, meta descriptions, Open Graph metadata, canonical URLs, and JSON-LD (`Organization` and `Product` schema).

---

## Latest Verification Report (Google Chrome & Microsoft Edge)

Tested against the production build (`npm.cmd run build` + `vite preview`):

- **Build Verification:** `tsc -b && vite build` passed (`2160` modules transformed in `9.63s`, zero TypeScript errors).
- **Palette & Theme Computed Checks (Google Chrome):**
  - Homepage: `body` (`rgb(252, 250, 253)` / `rgb(36, 33, 38)`), Brand Story (`rgb(233, 225, 242)`), Newsletter (`rgb(246, 221, 229)`), Primary CTA (`rgb(36, 33, 38)` / `rgb(255, 255, 255)`), Footer (`rgb(36, 33, 38)` / `rgb(245, 241, 247)`).
  - All 6 Category Themes (`50` curated SKUs each): verified computed strip/pill/hero tokens (`#DCE5D8` + `#E9E1F2` on Western Wear, `#F5F1F7` + `#EBC2D0` + `#344C3C` on Ethnic Wear, `#E9E1F2` + `#F6DDE5` on Dresses/Tops, `#F5F1F7` + `#DCE5D8` on Denim, `#F8F5F0` + `#DCE5D8` on Accessories) and `GLOW10` 10% coupon message on Checkout.
- **Google Chrome (10 Viewports: `320px`, `375px`, `425px`, `600px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`, `2560px`):**
  - Passed: `0` horizontal overflow issues, `0` broken images, `0` runtime JS exceptions.
- **Microsoft Edge (`320px`, `375px`, `768px`, `1440px`):**
  - Passed: `0` horizontal overflow issues, `0` runtime JS exceptions.
- **Unverified Browsers:** Firefox and Safari were not installed in this Windows test environment.

---

## Known Limitations (Frontend-Only Demonstration)

- **No Backend / Database:** Catalogue data (`src/data/products.ts`) is static TypeScript data; cart, wishlist, demo profile, saved addresses, and demo orders persist strictly in browser `localStorage`.
- **Simulated Authentication, Checkout & Admin:** Sign-in/logout, checkout payment options, delivery/return placeholders, sample ratings, and the Admin Overview are frontend-only demonstrations—no real payments or authentication occur.
- **Representative Photography Labeling:** Where multiple SKU editions share a curated studio photograph, cards and product detail pages transparently label the image as `"Representative studio view"`.
- **Image Credits:** Bespoke hero, editorial banners, and primary studio lookbook photography generated for GirlGlow; additional category-matched fashion photography sourced from Pexels (free Pexels License) and stored locally as optimized WebP files in `src/assets/images/`.
