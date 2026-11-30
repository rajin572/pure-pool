# Design system

Source: `pure_pool_backoffice_admin_dashboard/src/index.css`, `pure_pool_backoffice_admin_dashboard/components.json`, `pure_pool_backoffice_admin_dashboard/index.html`, `pure_pool_backoffice_admin_dashboard/src/Components/ui/CustomUi/**`, `pure_pool_backoffice_admin_dashboard/AGENTS.md` (§2, §5, §6 conventions only), `pure_pool_backoffice_website/src/app/globals.css`, `pure_pool_backoffice_website/src/app/layout.tsx`, `pure_pool_backoffice_website/components.json`, `pure_pool_backoffice_website/src/components/ui/CustomUi/**`. Snapshot 2026-11-23. Code is the source of truth; re-check the CSS if it changed.

The designs come from Figma. The backend guide names the pages "Back Office Dashboard", "Web Design – Client", "App Design – Client" and "App Design – Technician" (`backend_purepool/docs/API_IMPLEMENTATION_GUIDE.md` line 7). Figma link: see `01-discovery/qa.md`.

The two frontends have **separate token sets**. They share some names (`primary-color`, `base-color`, …) but the values and some utility names differ. Do not copy classes from one app to the other without checking this page.

Both apps use Tailwind v4 with no `tailwind.config`. Tokens live in the CSS file under `@theme`. Each `--color-<name>` produces the utilities `bg-<name>`, `text-<name>`, `border-<name>`, `ring-<name>`, `fill-<name>` and so on.

---

## 1. Admin dashboard (`pure_pool_backoffice_admin_dashboard`)

### 1.1 Setup

| Item | Value | Where |
|---|---|---|
| shadcn style | `new-york`, `rsc: false`, baseColor `neutral`, CSS variables on, icons `lucide` | `components.json` |
| Tailwind entry | `src/index.css` (`@import "tailwindcss"`, `@import "tw-animate-css"`) | `index.css` L2–3 |
| `src/App.css` | Empty file, imported by `App.tsx` | — |
| Page title | "Pure Pool Back Office Dashboard" | `index.html` |

### 1.2 Brand color tokens (`@theme`, `index.css` L7–19)

| Token | Value | Utilities | Line |
|---|---|---|---|
| `--color-primary-color` | `#ffffff` | `bg-primary-color`, `text-primary-color` | L8 |
| `--color-background-color` | `#fbfbfa` | `bg-background-color` | L9 |
| `--color-secondary-color` | `#1668d6` | `bg-secondary-color`, `text-secondary-color` | L10 |
| `--color-base-color` | `#0f172a` | `text-base-color` | L11 |
| `--color-secondbase-color` | `#0f52ac` | `text-secondbase-color` | L12 |
| `--color-third-color` | `#1668d6` (same value as `secondary-color`) | `bg-third-color`, `text-third-color` | L13 |
| `--color-highlight` | `#5e6062` | `text-highlight`, `bg-highlight` | L14 |
| `--color-input-color` | `#f4f4f2` | `bg-input-color` | L15 |
| `--color-error` | `#e53935` | `text-error`, `bg-error` | L16 |
| `--color-success` | `#11c186` | `text-success`, `bg-success` | L17 |
| `--color-warning` | `#ffa500` | `text-warning`, `bg-warning` | L18 |

`html, body` also hard-code `background-color: #fbfbfa` (L25).

> AGENTS.md §5 calls `secondary-color` "brand purple" and `secondbase-color` "secondary/muted text". Those labels come from the earlier project. In this codebase both values are **blue** (`#1668d6`, `#0f52ac`). Go by the values above. `PageWraper` and `ReuseTabs` use `text-secondbase-color` for subtitles and inactive tabs.

### 1.3 shadcn semantic tokens (`:root` L111–168, mapped by `@theme inline` L69–108)

These produce `bg-background`, `text-foreground`, `bg-primary`, `bg-muted`, `border-border`, `bg-sidebar` and similar utilities. They are **not** the same as the `*-color` tokens above. For example, `bg-primary` is `#170c28` while `bg-primary-color` is `#ffffff`.

| Token | Light (`:root`) | Line |
|---|---|---|
| `--background` / `--card` / `--popover` | `#ffffff` | L115, L119, L123 |
| `--foreground` / `--card-foreground` / `--popover-foreground` | `#170c28` | L116, L120, L124 |
| `--primary` / `--secondary` | `#170c28` (foreground `#ffffff`) | L127–130 |
| `--muted` / `--accent` | `#efefef` (foreground `#170c28`) | L133–138 |
| `--destructive` | `#e53935` | L141 |
| `--border` / `--input` | `#efefef` | L144, L147 |
| `--ring` | `#170c28` | L150 |
| `--chart-1`, `-2`, `-5` | `#170c28` | L153–157 |
| `--chart-3` | `#00c566` | L155 |
| `--chart-4` | `#facc15` | L156 |
| `--sidebar` | `#ffffff` | L160 |
| `--sidebar-foreground` | `#3a3b40` | L161 |
| `--sidebar-primary` / `--sidebar-ring` | `#1668d6` | L162, L167 |
| `--sidebar-primary-foreground` | `#ffffff` | L163 |
| `--sidebar-accent` | `#eef4fd` | L164 |
| `--sidebar-accent-foreground` | `#1668d6` | L165 |
| `--sidebar-border` | `#e8e8e4` | L166 |

The base layer (L227–234) applies `border-border outline-ring/50` to every element and `bg-background text-foreground` to `body`.

### 1.4 Typography

- Font: **Figtree**, weights 300–900 plus italics. It is loaded by a Google Fonts `@import` on `index.css` L1 and set on `html, body` at L23 (`font-family: "Figtree", sans-serif`).
- No `--font-*` theme token exists, so `font-sans` still resolves to Tailwind's default stack. Figtree applies only through inheritance from `body`.
- No type scale tokens. Sizes are inline utilities. `PageWraper` uses `text-2xl lg:text-[28px] font-semibold` for titles and `text-sm` for descriptions.

### 1.5 Radius

`--radius: 0.625rem` (L112). Derived values (L70–76):

| Token | Formula |
|---|---|
| `rounded-sm` | `--radius - 4px` |
| `rounded-md` | `--radius - 2px` |
| `rounded-lg` | `--radius` |
| `rounded-xl` | `--radius + 4px` |
| `rounded-2xl` | `--radius + 8px` |
| `rounded-3xl` | `--radius + 12px` |
| `rounded-4xl` | `--radius + 16px` |

### 1.6 Shadows, custom utilities, global rules

- No `--shadow-*` tokens. Components use one-off values such as `shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]` and plain `shadow-sm`.
- Scrollbar (L28–41): 5px wide, thumb `#1668d6`, track `#ffffff`.
- `.scrollbar-none` (L46–52): hides scrollbars.
- `th` has its bottom border forced to 0 (L42–44).
- Number-input spinners are hidden (L60–64).
- `.active` (L65–67): `color: #f9f9f9 !important`.
- `.swiper-pagination-bullet` (L54–58): 15px bullets, `#170c28`. This looks like a leftover from the earlier project.
- `tw-animate-css` is imported for animation utilities.

### 1.7 Dark mode

`@custom-variant dark (&:is(.dark *))` (L5) and a `.dark` block (L171–225) are defined. That block sets most surfaces and the sidebar to `#170c28` with white foreground. No code was found that adds the `dark` class, so dark mode is **defined but unused**.

### 1.8 Breakpoints

Not customised. Tailwind defaults apply (`sm`, `md`, `lg`, `xl`, `2xl`).

---

## 2. Customer website (`pure_pool_backoffice_website`)

### 2.1 Setup

| Item | Value | Where |
|---|---|---|
| shadcn style | `base-nova`, `rsc: true`, baseColor `neutral`, CSS variables on, icons `lucide`, `menuColor: default`, `menuAccent: subtle` | `components.json` |
| Tailwind entry | `src/app/globals.css` (`tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`) | `globals.css` L1–3 |
| Body background | `bg-background-color!` (important) on `<body>` | `src/app/layout.tsx` L37 |

### 2.2 Brand color tokens (`@theme default`, `globals.css` L6–23)

| Token | Value | Utilities | Line |
|---|---|---|---|
| `--color-primary-color` | `#ffffff` | `bg-primary-color`, `text-primary-color` | L10 |
| `--color-background-color` | `#f9fafb` | `bg-background-color` | L11 |
| `--color-secondary-color` | `#1668d6` | `bg-secondary-color`, `text-secondary-color` | L12 |
| `--color-base-color` | `#060709` | `text-base-color` | L13 |
| `--color-base-secondary-color` | `#5e6062` | `text-base-secondary-color` | L14 |
| `--color-anchor-color` | `#1668d6` | `text-anchor-color` | L15 |
| `--color-highlight-color` | `#eaecfe` | `bg-highlight-color` | L16 |
| `--color-lighter-color` | `#797979` | `text-lighter-color` | L17 |
| `--color-input-color` | `#efefef` | `bg-input-color` | L18 |
| `--color-error-color` | `#e53935` | `text-error-color`, `bg-error-color` | L19 |
| `--color-success-color` | `#16a249` | `text-success-color`, `bg-success-color` | L20 |
| `--color-warning-color` | `#f59f0a` | `text-warning-color`, `bg-warning-color` | L21 |

Differences from the admin app:

- Status colours use a `-color` suffix here (`text-error-color`). Admin uses `text-error`.
- `#5e6062` is `base-secondary-color` here and `highlight` in admin.
- `highlight-color` here is a light lavender, `#eaecfe`.
- There is no `secondbase-color` or `third-color`.

### 2.3 shadcn semantic tokens (`:root` L68–101, mapped by `@theme inline` L24–66)

These are the shadcn neutral defaults in OKLCH. Only the sidebar tokens are branded.

| Token | Light value | Line |
|---|---|---|
| `--background` / `--card` / `--popover` | `oklch(1 0 0)` | L69, L71, L73 |
| `--foreground` | `oklch(0.145 0 0)` | L70 |
| `--primary` | `oklch(0.205 0 0)` (foreground `oklch(0.985 0 0)`) | L75–76 |
| `--secondary` / `--muted` / `--accent` | `oklch(0.97 0 0)` | L77, L79, L81 |
| `--muted-foreground` | `oklch(0.556 0 0)` | L80 |
| `--destructive` | `oklch(0.577 0.245 27.325)` | L83 |
| `--border` / `--input` | `oklch(0.922 0 0)` | L84–85 |
| `--ring` | `oklch(0.708 0 0)` | L86 |
| `--chart-1` … `--chart-5` | `oklch(0.87 / 0.556 / 0.439 / 0.371 / 0.269 0 0)` | L87–91 |
| `--sidebar` | `#ffffff` | L93 |
| `--sidebar-foreground` | `#060709` | L94 |
| `--sidebar-primary` / `--sidebar-ring` | `#1668d6` | L95, L100 |
| `--sidebar-primary-foreground` | `#ffffff` | L96 |
| `--sidebar-accent` | `#e5f9f1` | L97 |
| `--sidebar-accent-foreground` | `#1668d6` | L98 |
| `--sidebar-border` | `#f1f5f9` | L99 |

As in the admin app, `bg-primary` (near-black) is not the same as `bg-primary-color` (white).

### 2.4 Typography

- Font: **Onest**, loaded through `next/font/google` (`subsets: ["latin"]`, `variable: "--font-onest"`, `display: "swap"`) in `src/app/layout.tsx` L6–10.
- The font is applied on `<html>` and `<body>` (L35, L37).
- `--font-sans`, `--font-mono` and `--font-heading` all equal `var(--font-onest), "Onest", sans-serif` (`globals.css` L7–9 and L27–29).
- The base layer forces Onest on every element and on html/body (L137–156) and turns on font smoothing (`antialiased`, `optimizeLegibility`).
- No type scale tokens. `SectionHeading` and `PageWraper` set sizes inline. `PageWraper` uses `text-2xl lg:text-3xl font-bold text-foreground`.

### 2.5 Radius

`--radius: 0.625rem` (L92). The derived values are **multipliers** (L59–65), not the admin app's px offsets:

| Token | Formula |
|---|---|
| `rounded-sm` | `--radius * 0.6` |
| `rounded-md` | `--radius * 0.8` |
| `rounded-lg` | `--radius` |
| `rounded-xl` | `--radius * 1.4` |
| `rounded-2xl` | `--radius * 1.8` |
| `rounded-3xl` | `--radius * 2.2` |
| `rounded-4xl` | `--radius * 2.6` |

### 2.6 Shadows, custom utilities, motion

- No `--shadow-*` tokens. Shadows are ad hoc.
- `--animate-border: border 4s linear infinite` (L22) gives an `animate-border` utility. No `@keyframes border` was found in `src/`; see the open questions.
- `.scrollbar-none` (L159–165).
- `.spotlight-card` and `.spotlight-card-invert` (L168–196): a glow that follows the cursor, driven by `--spot-x` and `--spot-y`. It is used on service, pricing and testimonial cards, with hook `src/lib/useSpotlight.ts`.
- `prefers-reduced-motion: reduce` (L199–211) cuts animations and transitions to 0.01ms and turns off smooth scroll.
- Motion stack:
  - GSAP with `@gsap/react` (helpers in `src/lib/gsap-util.ts`).
  - GSAP `ScrollSmoother` + `ScrollTrigger`, wrapped by `CustomUi/animation/SmoothScroller`.
  - The `lenis` package, used through `useLenis` in `animation/components/Preloader.tsx`, which refers to a `LenisSmoothScroll` component. Which smooth-scroll system is actually mounted is not confirmed here.
  - The magnetic hover hook `src/lib/useMagnetic.ts`.

### 2.7 Dark mode

`@custom-variant dark` (L5) and a `.dark` block (L103–135, stock shadcn OKLCH dark values) are defined. No code that toggles the `dark` class was found, so dark mode is **defined but unused**.

### 2.8 Breakpoints

Not customised. Tailwind defaults apply. Layout width comes from `Container`: `w-[90%] max-w-[1550px] mx-auto`. The admin `Container` is `w-[95%] mx-auto` with no max width.

---

## 3. Reusable component catalogue

The file names keep the codebase's spelling ("Reuseable", "Wraper"), and some export names differ from the file name. Import the default export from the file path.

### 3.1 Admin: `src/Components/ui/CustomUi/`

| File | Export | Purpose | Key props |
|---|---|---|---|
| `PageWraper.tsx` | `PageWraper` (default) | Standard page shell: `Container`, title block, actions slot | `title`, `preTitle?`, `description?`, `actions?`, `className?`, `children` |
| `Container.tsx` | `Container` | Width wrapper (`w-[95%] mx-auto`) | `children`, `className?` |
| `ReuseableTable.tsx` | `ReusableTable` (default), `Column<T>` | Typed data table with optional pagination and footer | `data`, `columns` (`header`, `accessorKey`, `render?`, `fixed?`, `width?`), `pagination?`, `currentPage?`, `setCurrentPage?`, `limit?`, `total?`, `onRowClick?`, `scroll?`, `hideHeader?`, `rowClassName?`, `headerClassName?`, `footer?`, `caption?` |
| `ReusablePagination.tsx` | default | Pagination used by the table | `currentPage`, `setCurrentPage`, `limit`, `total` |
| `ReuseableModal.tsx` | `ReusableModal` (default) | Dialog wrapper | `title`, `children`, `trigger?` (ReactNode), `open?`, `onOpenChange?`, `description?`, `footer?`, `maxWidth?`, `showCloseButton?`, `closeButtonText?`, `showXCloseButton?`, `contentClassName?` |
| `ReuseableSheet.tsx` | `ReusableSheet` (default) | Side drawer | `title`, `children`, `open?`, `onOpenChange?`, `trigger?`, `description?`, `footer?`, `side?` (`right` / `left` / `top` / `bottom`), `width?` |
| `Modal/ConfirmModal.tsx` | `ConfirmModal<T>` (default) | Confirm, delete or approve dialog, with an optional reason field | `open`, `onCancel`, `currentRecord`, `onConfirm(record, reason?)`, `title?`, `description?` (ReactNode), `confirmText?`, `cancelText?`, `variant?` (`danger` / `warning` / `success` / `info`), `loading?`, `iconPreset?`, `icon?`, `withReason?`, `reasonLabel?`, `reasonRequired?`, `warningText?` |
| `ReuseTag.tsx` | `Tag` (default) | Status pill, soft style (`bg-*-100 text-*-600`) | `children` (string or number), `theme?` (`error` / `warning` / `success` / `blue` / `purple` / `orange`, default `blue`), `className?` |
| `ReuseTabs.tsx` | `ReuseTabs` (default) | Rounded pill tabs with drag-scroll and numeric badges | `options` (`label`, `value`, `badge?`), `value`, `onChange`, `className?` |
| `ReusableTabs.tsx` | `ReusableTabs` (default) | Generic typed tab bar | `tabs`, `activeTab`, `onTabChange`, `align?` |
| `DraggableTabsWrap.tsx` | `DraggableTabsWrap` | Horizontal drag-scroll wrapper for tab rows | `children`, `className?`, plus div attributes |
| `ReusableTooltip.tsx` | `ReusableTooltip` | Tooltip wrapper | `children`, `content`, `side?`, `align?`, `delayDuration?` |
| `EmergencyBanner.tsx` | `EmergencyBanner` (default) | Emergency notice bar (hard-coded `bg-[#D6493C]`, white text) with a "View" button (defaults to `/admin/emergency`) | `message?`, `badgeText?`, `buttonText?`, `onView?`, `viewHref?`, `showButton?`, `className?`, `buttonClassName?` |
| `SpinLoader.tsx` | default | In-page loading animation (draws an animated **scissors** SVG) | none |
| `Loading.tsx` | default | Full-screen route loader (`react-spinners` FadeLoader, `#2C1C43`) | none |
| `NotFound/NotFound.tsx` | default | 404 page for the catch-all route | none |
| `Accordion.tsx` | default | FAQ item with edit and delete hooks | `item {question, answer}`, `num`, `isEditing`, `showFaqUpdateModal`, `showFaqDeleteModal`, `className?` |
| `RichTextEditor.tsx` | `RichTextEditor` (default), `RichTextRenderer` | Rich-text editor and renderer | `content`, `setContent`, `placeholder?`, `minHeight?`, `className?` |
| `ReuseImagePreview.tsx` | `ImagePreview` | Image with a preview overlay | `src`, `alt`, `className?`, `title?` |
| `ReuseRating.tsx` | default | Star rating | `value`, `setValue?`, `canChange?`, `maxRating?`, `size?`, `allowHalf?`, `showValue?`, colour props |
| `ReuseYearSelect.tsx` | `YearOption` (default) | Year dropdown | `currentYear`, `setThisYear`, `className?` |
| `PriceRangeSlider.tsx` | default | Min/max price slider. Self-contained state, takes no props | none |
| `VideoPlayer.tsx` | default | `<video>` with download and picture-in-picture turned off | `videoSrc`, `className?` |

Form building blocks, `src/Components/ui/CustomUi/ReuseForm/`:

| File | Exports | Purpose / key props |
|---|---|---|
| `ReuseableForm.tsx` | `ReuseableForm` (default) | `<form>` bound to react-hook-form: `form` (`UseFormReturn`), `onSubmit?`, `children`, `className?`, `id?` |
| `Form.tsx` | `FormBase`, `FormInput`, `FormTextarea`, `FormPassword`, `FormSelect` (+ re-exported `SelectItem`), `FormMultiSelect`, `FormCheckbox`, `FormSwitch`, `FormUpload`, `FormDatePicker`, `FormTimePicker`, re-export `ReuseableForm` | Controlled fields. All take `control`, `name`, `label?`, `description?`, `className?`, plus field-specific props such as `placeholder` and `prefix`. Layout options on `FormBase`: `horizontal?`, `controlFirst?` |
| `ReuseSearchInput.tsx` | default | Debounced search box: `setSearch`, `setPage?` (resets to page 1), `debounceDelay?` (default 500 ms), `placeholder?`, `showIcon?` |
| `ReuseFilterSelect.tsx` | default | Filter dropdown: `options`, `value?`, `onChange`, `placeholder?`, `label?`, `allowClear?`, `onClear?`, `disabled?`, class props |
| `ReuseDatePicker.tsx` | `DatePicker` | `value`, `onChange`, `placeholder?`, `formatString?` (default `PPP`), `disablePast?`, `Layout?`, `displayText?`, `showText?` |
| `ReuseTimePicker.tsx` | `ReuseTimePicker` | `value`, `onChange`, `selectedDate?`, `timeFormat?` (`12-hour` / `24-hour`), `disablePast?`, `disable?` |
| `MultiSelect.tsx` | `MultiSelect` | `value?`, `onChange`, `options`, `placeholder?` |
| `FileUpload.tsx` | `FileUpload` | `value?` (`FileWithPreview[]`), `onChange`, `maxFiles?`, `accept?` |

Other shared pieces: shadcn primitives in `src/Components/ui/*.tsx` (avatar, badge, button, calendar, checkbox, collapsible, dialog, dropdown-menu, field, form, input-group, input, label, pagination, popover, scroll-area, select, separator, sheet, sidebar, skeleton, switch, table, textarea, tooltip). Layout chrome is in `src/Components/Layout/` (`DashboardLayout`, `Main`, `Topbar`) and `src/Components/Shared/` (sidebar set, `StatusBadge`, `AuthLayout`).

### 3.2 Website: `src/components/ui/CustomUi/`

These mirror the admin set, with the differences noted.

| File | Export | Purpose | Key props / differences from admin |
|---|---|---|---|
| `PageWraper.tsx` | default | Simple section with an H1 (`p-10`, `text-foreground`) | `title` (string only), `className?`, `children`. No `description` or `actions` |
| `Container.tsx` | default | `w-[90%] max-w-[1550px] mx-auto` | `children`, `className?` |
| `SectionHeading.tsx` | default | Marketing section heading: badge or overline, title, description | `title`, `badge?`, `description?`, `align?`, `variant?` (`default` / `light`), `titleAs?`, `maxWidth?`, class props |
| `ReusableGradientButton.tsx` | default | Gradient CTA with magnetic hover. Renders as a button or as a link (`type: "redirect"`) | `children`, `leftIcon?`, `rightIcon?`, `size?` (default `lg`), `fullWidth?`, `gradientFrom?`, `gradientTo?`, `className?` |
| `ReuseableTable.tsx` | `ReusableTable` (default), `Column`, `FooterCell` | Data table | Same as admin minus `hideHeader`, `rowClassName`, `headerClassName` |
| `ReusablePagination.tsx` | default | Pagination | Same as admin |
| `ReuseableModal.tsx` | `ReusableModal` (default) | Dialog | `title?` is optional here. `trigger?` must be a **ReactElement** (admin accepts ReactNode) |
| `ReuseableSheet.tsx` | `ReusableSheet` (default) | Drawer | `title` and `description` take strings only. `trigger?` is a ReactElement |
| `Modal/ConfirmModal.tsx` | default | Confirm dialog | Same as admin, but `description` is a string and there is no `warningText` |
| `Modal/DownloadModal.tsx` | default | "Coming Soon… Our Apps Will Be Available Soon." dialog around a trigger | `children` (trigger), `className?` |
| `ReuseTag.tsx` | `Tag` (default), `TagTheme` | Status pill, **solid** style (`bg-*-500 text-white`, yellow uses `-400`) | Same themes as admin |
| `ReusableTabs.tsx` | `ReusableTabs` (default, also exported as `ReuseableTabs`) | Tab bar that syncs with URL query params | `tabs`, `activeTab`, `onTabChange?`, `align?`, `resetPage?`, `resetParams?`, `tabName?`, `variant?` (`default` / `bordered`), `useContainer?`, class props |
| `ReusableTooltip.tsx` | `ReusableTooltip` | Tooltip | `children` must be a ReactElement |
| `Accordion.tsx` | default | FAQ item | Adds `variant?` (`admin` / `bordered` / `card`), `defaultOpen?`, `questionClassName?`, `answerClassName?`. Edit and delete handlers are optional |
| `SpinLoader.tsx` | default | In-page loader (same scissors SVG as admin) | none |
| `Loading.tsx` | default | Full-screen FadeLoader | none |
| `ReuseImagePreview.tsx`, `ReuseRating.tsx`, `ReuseYearSelect.tsx`, `PriceRangeSlider.tsx` | — | Same purpose as in admin | — |
| `ReuseForm/*` | `ReuseableForm`, `FormInput` … `FormTimePicker`, `ReuseSearchInput`, `ReuseFilterSelect`, `DatePicker`, `ReuseTimePicker`, `MultiSelect`, `FileUpload` | Same set as admin | `ReuseFilterSelect` has no `contentClassName` |

Website-only animation set, `CustomUi/animation/`, built on GSAP:

- Effects: `ChromaticLens`, `CustomCursor` (exports `DynamicCursor`), `DaynamicCursor`, `MarqueeRibbons`, `MarqueeTrack`, `PageTransition`, `RevealText`, `SmoothScroller` (GSAP ScrollSmoother, with `useSmoother`), `SplitLinesReveal`, `TypewriterEffect`, `WaveColorShift`.
- Sections in `animation/components/`: `AnimatedMarque` (`ParallaxMarquee`), `HorizontalScroll`, `Preloader`, `ProjectExpandingGallery`, `ScreenshotMarquee`, `TestimonialMarquee`.

Other shared pieces:

- shadcn primitives in `src/components/ui/*.tsx`: the same list as admin minus `form`, plus `input-otp`.
- `src/components/shared/`: marketing `Navbar` and `Footer`, plus `RichTextEditor`. (The copied admin-sidebar set and `(dashboardLayout)` were removed on 2026-11-23, Q-12.)

---

## 4. Usage rules

These come from the code and the still-valid parts of admin `AGENTS.md` §2.4–§2.8, §5 and §6. AGENTS.md page and endpoint lists belong to an older project; ignore them.

1. **Reuse before you build** (AGENTS §2.6). Map each need to its component:
   - Tables: `ReusableTable`
   - Modals and drawers: `ReusableModal` / `ReusableSheet`
   - Confirmations (delete, block, approve, reject): `ConfirmModal`
   - Search: `ReuseSearchInput`
   - Filter dropdowns: `ReuseFilterSelect`
   - Status badges: `Tag` (`ReuseTag`)
   - In-page loading: `SpinLoader`. Use `Loading` only for full-screen, route-level loading.
   - Page shell: `PageWraper`
   - Form fields: the `Form*` controls

   When a design differs from a component's default look, override it through props or `className` (for example, `<Tag className="bg-green-500 text-white">`). If the difference will recur, make that part configurable in the component (§2.7).
2. **Standard list page** (admin, §2.4): `PageWraper` → `ReuseSearchInput` / filters → `isFetching ? SpinLoader : ReusableTable` → detail modal → `ConfirmModal`.
3. **Colours** (§5): use the tokens from this page (`text-base-color`, `bg-secondary-color`, …). Do not put raw hex values or generic Tailwind greys on content text.
   - The existing `ReuseTag` themes use Tailwind palette colours. That is accepted.
   - Use the token names **of the app you are in**: `text-error` in admin, `text-error-color` on the website.
4. **Empty states** (§5): plain centred text, for example `py-10 text-center text-secondbase-color text-sm` in admin.
5. **Dates** (§5): `formatDate`, `formatDateTime`, `formetDateAndTime` and `formetTime` from `@/utils/dateFormet`. Both apps have this file. The misspelling is intentional.
6. **Forms** (§6, both apps):
   - Use react-hook-form + Zod via `zodResolver`, wrapped in `ReuseableForm` with the `Form*` controls.
   - For edit forms, call `reset(record)` inside a `useEffect`.
   - Schemas go in `src/schemas/`, which exists in both apps.
7. **Mutations and toasts:**
   - Run mutations through `tryCatchWrapper`, which shows sonner loading, success and error toasts. Do not use raw `.unwrap()` or try/catch.
   - Admin mounts `<Toaster position="top-center" />` in `src/Components/Layout/Main.tsx`.
   - The website imports `sonner` (in `tryCatchWrapper` and `QuoteRequestModal`) but **no `<Toaster />` mount was found**; see open questions.
8. **Design-only phase** (§2.8, admin):
   - Write the real RTK integration first, verify the request shape, then comment it out under `// TODO: wire to use<X>Query…`.
   - Render a local `DUMMY_*` array or `Components/<Feature>/data.ts` in the meantime. All current admin pages follow this pattern; see `screens.md`.
   - On the website, the matching pattern is a `MOCK_*` constant in the service file, with the real `fetchWithAuth` call kept in a comment.
9. **Match Figma exactly** (§2.7): spacing, colours, and which elements appear. Verify visually in the running dev server before calling a screen done.
10. **Icons:** `lucide-react` in both apps (`components.json` `iconLibrary`).
11. **Website motion:** use the GSAP helpers in `src/lib/gsap-util.ts`, which export `prefersReducedMotion`, and respect the global reduced-motion rule.

---

## 5. Open points noticed while extracting

These are recorded here for traceability; the Q&A file tracks their answers.

- Admin `AGENTS.md` colour labels ("brand purple") do not match the actual blue values.
- Admin shadcn `--primary`, `--ring` and charts are `#170c28` (dark purple), while the brand blue is `#1668d6`. It is unclear which one shadcn `Button` default variants should show.
- Website `animate-border` references a `border` keyframe that is not defined.
- `SpinLoader` in both apps draws scissors, and admin has a `.swiper-pagination-bullet` rule. Both look like leftovers from the earlier salon project.
- Website `Loading.tsx` passes a malformed colour string (`"#0c3188\n      "`).
- No `<Toaster />` is mounted on the website.
- Dark-mode token blocks exist in both apps, but nothing toggles them.
- `EmergencyBanner` uses a raw hex value (`#D6493C`) that is not a token. It is also not the admin `--color-error` (`#e53935`).
- The website has two smooth-scroll systems (GSAP ScrollSmoother in `SmoothScroller`, Lenis in `Preloader`). It is unclear which one is canonical.
