# GirlGlow — Wear Your Own Story (V6)

A contemporary, editorial-grade women's fashion e-commerce storefront built with React, TypeScript, Vite, Framer Motion, and Lucide Icons.

© 2026 GirlGlow. All Rights Reserved to Kallu Vaishnavi.

---

## Brand & V7 Design Architecture

- **Brand Name:** GIRLGLOW
- **Tagline:** Wear Your Own Story.
- **V7 Colour Architecture (`src/styles/tokens.css`):**
  - **Primary Neutrals:** Porcelain Silk (`#FAF8F5`), Champagne Cream (`#E8D8C3`), Warm Pearl (`#F0EBE4`), Soft Ivory (`#FDFBF8`), White (`#FFFFFF`)
  - **Rose & Blush:** Dusty Rose (`#C58E98`), Rosewood (`#87535D`), Blush Satin (`#E8C4C9`)
  - **Lavender:** Muted Mauve (`#A987A9`), Lavender Mist (`#DCD2E8`), Deep Plum (`#493449`)
  - **Natural Tones:** Sage (`#9BA58D`), Olive Grey (`#737A69`), Walnut (`#705747`), Espresso (`#332820`)
  - **Premium Accents:** Champagne Gold (`#C5A477`), Deep Charcoal (`#252323`), Midnight Burgundy (`#512B3A`), Warm Slate (`#625B57`)
  - **Page-Specific Colour Identities (`data-page-theme`):** Distinct theme tokens applied per category (`western-wear`, `ethnic-wear`, `dresses`, `tops`, `denim`, `accessories`).
- **6-Level Liquid Glass Material System (`src/styles/materials.css`):**
  - `glass-base`, `glass-elevated`, `glass-floating`, `glass-translucent`, `glass-modal`, and `glass-dark-editorial` with subtle refraction highlights and mobile-optimized backdrop blur.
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

- **8-Stage Cinematic Intro (`src/components/IntroSplash/IntroSplash.tsx`):** Dark backdrop, ambient lavender + champagne reflections, `glass-dark-editorial` surface, masked `GIRLGLOW` wordmark reveal, staggered tagline, diagonal light sweep, skip button / `Escape`, and automatic `prefers-reduced-motion` bypass.
- **6 Distinct Categories (300 Total SKUs, 50 per Category):** Western Wear, Ethnic Wear, Dresses, Tops, Denim, and Accessories—each with unique `id`, unique `sku`, subcategory filters, sorting, and curated local WebP photography.
- **Motion Layers (`src/motion/` & `src/components/Motion/`):**
  - Centralized `MOTION_EASE` & `MOTION_DURATION` tokens.
  - Desktop-only `AmbientSilkCanvas` (pauses offscreen via `IntersectionObserver`, disabled on mobile and reduced motion).
  - Desktop hero parallax + sticky editorial Brand Story storytelling.
  - Desktop Mega Menu with subcategory deep-linking (`?sub=...`), mobile bottom-sheet Quick View & Filter sheets (`env(safe-area-inset-bottom)` + `viewport-fit=cover`), floating iOS-style mobile bottom tab bar (`MobileTabBar.tsx`), desktop shared-element `layoutId` navigation indicator, scroll-locked accessible modals (`SizeGuideModal.tsx`, `ConfirmDialog.tsx`), animated `ToggleSwitch`, unified 9-variant `Button` system (`src/components/Buttons/Button.tsx`), `Copy GLOW10` feedback pill, crossfade PDP galleries, and lazy-loaded routes with `ProductSkeletonGrid` + `ErrorBoundary`.
- **SEO & Structured Data (`src/components/Seo/SeoHead.tsx`):** Per-route document titles, meta descriptions, Open Graph metadata, canonical URLs, and JSON-LD (`Organization` and `Product` schema).

---

## V6 QA Report (Google Chrome & Microsoft Edge)

Tested against the production build (`npm.cmd run build` + `vite preview`):

- **Build Verification:** `tsc -b && vite build` passed (`2160` modules transformed in `9.68s`, code-split route chunks, zero TypeScript errors).
- **Google Chrome (10 Viewports: `320px`, `375px`, `425px`, `600px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`, `2560px`):**
  - Passed: `0` horizontal overflow issues, `0` broken images, `0` runtime JS exceptions.
  - Passed: Desktop shared-element active nav bar (`hasActiveBar: true`) + hidden mobile dock (`mobileBarHidden: true`); `375px` mobile floating tab bar (`grid`); `ToggleSwitch` In Stock Only (`48` filtered Western Wear cards); `Denim Size Guide` modal open + scroll lock + `Escape` close; `Copy GLOW10` feedback (`true`); `ConfirmDialog` alertdialog open & Clear Bag execution (`true`).
- **Microsoft Edge (`320px`, `375px`, `768px`, `1440px`):**
  - Passed: `0` horizontal overflow issues, `0` runtime JS exceptions.
- **Unverified Browsers:** Firefox and Safari were not installed in this Windows test environment.

---

## Known Limitations (Frontend-Only Demonstration)

- **No Backend / Database:** Catalogue data (`src/data/products.ts`) is static TypeScript data; cart, wishlist, demo profile, saved addresses, and demo orders persist strictly in browser `localStorage`.
- **Simulated Authentication, Checkout & Admin:** Sign-in/logout, checkout payment options, delivery/return placeholders, sample ratings, and the Admin Overview are frontend-only demonstrations—no real payments or authentication occur.
- **Representative Photography Labeling:** Where multiple SKU editions share a curated studio photograph, cards and product detail pages transparently label the image as `"Representative studio view"`.
- **Image Credits:** Bespoke hero, editorial banners, and primary studio lookbook photography generated for GirlGlow; additional category-matched fashion photography sourced from Pexels (free Pexels License) and stored locally as optimized WebP files in `src/assets/images/`.
