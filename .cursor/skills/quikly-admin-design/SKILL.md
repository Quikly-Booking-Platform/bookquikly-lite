---
name: quikly-admin-design
description: >-
  Designer skill for Quikly Lite staff UIs: near-black brand accent, light and
  dark surfaces, hairline borders, FontAwesome icons, Tailwind CSS, and shared
  Quikly components (ReportTable, FormSelectWithSearch, FormInputNumber,
  ThemedFormActionButtons, StaffLayout). Use when designing, building, styling,
  restyling, or reviewing dashboards, settings, data tables, forms, sidebars,
  calendar chrome, setup, login, or React/Inertia staff UI in this repo, and when
  the user wants clean, calm polish or says "make it look better". Prefer this
  skill for staff visual polish.
---

# Quikly Lite admin design

Build staff UIs that feel restrained and local: light gray canvas, near-black brand, one accent, hairlines over heavy chrome. Data and content lead; UI chrome recedes.

This is the desktop Lite app (AdonisJS + Inertia + React + Tailwind CSS v4 + Tauri), not the hosted BookQuikly SaaS. Do not import partner `themeColors`, `ThemeContext`, color palettes, menu-alias hooks, or a blue `#2563eb` staff theme. Those files are not in this repository.

Never use Airbnb’s logo, icons, or proprietary fonts. Never introduce shadcn/ui or Lucide.

## First steps

1. Stack is AdonisJS + Inertia + React + TypeScript, Tailwind CSS v4, FontAwesome, and the existing light/dark theme in `inertia/lib/theme.ts`. Do **not** add shadcn, Lucide, ThemeContext, or an Airbnb `globals.css` drop-in.
2. Read [tokens.md](tokens.md) for brand, neutrals, dark surfaces, type, spacing, and calendar chrome.
3. Prefer existing Quikly Lite primitives over new one-offs. Workspace rules win on component choice (ReportTable, FormSelectWithSearch, FormInputNumber, ThemedFormActionButtons, Switch, no em dash).
4. Font is **Inter**, then `ui-sans-serif`, `system-ui`, set in `inertia/css/app.scss`. There is no `@fontsource-variable/inter` package here. Do not claim Cereal, Circular, or Inter Variable unless that package is actually added.
5. Light and dark mode already exist. Settings shows `ThemeToggle`. Follow `html.dark` overrides in `app.scss`. Do not invent a second dark theme.

## Core principles

1. **Light canvas, near-black ink.** Page background `#f5f5f5`. Surfaces `#fff`. Text `#111111`. Secondary text `text-gray-500` / `text-gray-600`. Avoid pure `#000` for body copy.
2. **One accent.** Staff markup uses `bg-teal-700`, `text-teal-800`, and `bg-teal-50`. In light mode `app.scss` remaps those to brand `#111827` / gray. In dark mode, teal stays visible (`text-teal-800` becomes `#5eead4`, selected fill `#134e4a`). Keep using the existing teal utility classes on shared controls so both themes keep working. Reserve the accent for the primary action, active nav, selected controls, and the on state of `Switch`.
3. **Hairlines, not shadows.** Separate with 1px `border-gray-200` / `border-gray-100`. Elevation is for floating layers: popovers, dropdowns, dialogs, and the existing ReportTable chrome.
4. **Soft geometry that matches the app.** Inputs, buttons, and list actions use `rounded-md`. Cards and list panels use `rounded-xl`. Do not invent a second pill-button system. Keep `ThemedFormActionButtons` as they are.
5. **Generous space.** Staff pages use `StaffLayout` (`p-6`, calendar `compact` with `p-3`). Form cards use `ResourceFormCard` (`p-5`). List panels use `ResourceListPanel`.
6. **Sentence case.** No ALL CAPS labels in new copy. Weight (500/600) does hierarchy. Reuse `ReportTable` even though its column headers are currently uppercase; do not add a second table to restyle them.
7. **Content first.** Avoid decorative gradients, glassmorphism, heavy illustrations, and colored card backgrounds.
8. **Calm motion.** Prefer short transitions already used by shared controls. Respect `prefers-reduced-motion`.

## Brand / accent

There is no runtime partner palette. Brand comes from CSS:

```scss
$brand: #111827; // inertia/css/app.scss
```

Staff controls keep the teal class names. Light mode remaps them:

| Markup class | Light mode result | Dark mode |
|---|---|---|
| `bg-teal-700` | `#111827` | default teal-700 |
| `text-teal-800` | `#111827` | `#5eead4` |
| `bg-teal-50` | `#f3f4f6` | `#134e4a` |
| `bg-slate-900` (sidebar) | `#111111` | slate-900 |

| Role | How to apply |
|---|---|
| Primary action | Shared buttons: `bg-teal-700 text-white`, or `ThemedFormActionButtons` / `ResourceListHeader` |
| Active nav | `bg-teal-700` on the `StaffLayout` link |
| Selected / on | `Switch` on state, `FormSelectWithSearch` selected row `bg-teal-50` |
| Destructive | red palette (`text-red-600`, confirm danger). Never brand fill |
| Success / warning | toast and status text; brand is not a status color |

Do not hard-code `#2563eb` in this app. Do not add `getCurrentThemeColors()`.

## Icons (FontAwesome)

Use `@fortawesome/react-fontawesome` and `@fortawesome/free-solid-svg-icons`. Do not add Lucide or shadcn icons.

- Sizes: `h-3.5 w-3.5` (dense nav and search), `h-4 w-4` (default), `h-5 w-5` (theme toggle).
- Inherit text color.
- List row actions are the shared **Manage** and **Archive** text buttons from `~/layouts/StaffLayout`. Keep the Archive label. Staff rows use Manage only.

Common mappings:

| Intent | Icon |
|---|---|
| Search | `faMagnifyingGlass` |
| Close | `faXmark` |
| Chevron | `faChevronLeft` / `faChevronRight` / `faChevronDown` |
| Calendar nav | `faCalendar`, `faClock`, `faUser`, `faScissors`, `faUserTie` |
| Theme | `faMoon` / `faSun` |
| Sidebar collapse | `faBars` |

## Component recipes

### Forms

- Fields from `~/ui/forms`: `FormInput`, `FormTextarea`, `FormInputNumber`, `FormSelectWithSearch`, `AppSelect`, `DateTimePicker`, `ColorPicker`.
- Description fields: `RichTextEditor` from `~/ui/forms/rich-text/Editor`. Appointment notes may use `FormTextarea`.
- Numeric fields: `FormInputNumber` only.
- Dropdowns: `FormSelectWithSearch` for form and filter selects. Appointment create and edit use `AppSelect`. Dedicated pickers stay `CustomerPicker` and `ServicePicker`.
- Active boolean: `Switch` from `~/ui/components/Switch` plus a plain “Active” label.
- Create / edit submit + cancel: `ThemedFormActionButtons`, `FormActionBar`, `FormSubmitButton`, `FormCancelButton`.
- Labels `text-sm font-medium`; helper `text-xs text-gray-500`; errors `text-sm text-red-600` with `border-red-500` on the field, matching `FormInput`.
- Page shells: `ResourceFormShell`, `ResourceFormCard`, `ResourceListHeader`, `ResourceListPanel` from `~/components/ResourcePages`.

### Buttons

- **Primary:** one per view region. Use `bg-teal-700` shared CTAs.
- **Secondary:** ink/gray outline on white (`border-gray-300 bg-white text-gray-800 hover:bg-gray-50`).
- **Destructive:** calendar cancel uses `ConfirmDialog`. Keep semantic red on confirm.
- Table row actions: **Manage** + **Archive** as shared text buttons. Do not replace them with icon-only or ellipsis-only actions unless the screen already has that pattern.

### Cards

`rounded-xl border border-gray-200 bg-white`, padding `p-5` on form cards and home KPI cards. Title `text-2xl font-semibold` on pages. Do not nest bordered cards inside bordered cards; use a divider or a `bg-gray-50` block.

### Data tables

Use `ReportTable` from `~/components/ReportTable`.

- Numbers `tabular-nums` where practical, right-aligned when monetary (`align: 'right'`), as the services price column does.
- Primary identifier column `font-semibold`.
- Pass `isLoading`, `emptyTitle`, and `emptyDescription`. Provide `renderMobileCard` on list pages that already do.
- Format service prices with `formatCountryPrice`.

### Tabs and filters

- Settings uses a gray pill tab strip (`rounded-lg bg-gray-100 p-1`) with a white selected tab. Match that on Settings. Do not add a second tab system.
- Service form uses a simple underline for its single General tab.
- List search lives in `ResourceListPanel`.

### Dialog / sheet / popover

Calendar confirms use `ConfirmDialog` (`gcal-confirm`). Other dialogs stay rounded, short sentence-case titles, secondary then primary. Destructive confirms keep semantic red.

### Empty states

Use `ReportTable` empty title and optional description. Centered muted copy, one primary add action from `ResourceListHeader` when the list is the page. No cartoon illustrations. Copy says Customers, Staff, and Services. There are no menu-alias hooks in this edition.

### KPI / stat

Home already uses label (`text-sm text-gray-500`) then value (`text-3xl font-semibold`). Keep that pattern. Appointment and customer counts are operational, not revenue.

### Calendar

The calendar is a dedicated Google Calendar-like surface (`gcal-*` in `app.scss`, `StaffLayout compact`). Keep that chrome. Do not restyle the calendar into a generic card dashboard. Match existing event, sidebar, and confirm styles when editing calendar UI.

### Auth and setup

Login and setup use the same `bg-teal-700` primary buttons and shared form fields. Keep those pages quiet: one card, one primary action.

## Layout

- Align with `StaffLayout` (sidebar + content). Do not invent a parallel sidebar.
- Sidebar links: Calendar, Customers, Services, Staff, Settings. Collapse state lives in `~/lib/collapse`.
- Page header: `text-2xl font-semibold`, optional actions on the right (`ResourceListHeader`, Settings `ThemeToggle`).
- Responsive: tables use `ReportTable` mobile cards or horizontal scroll; tap targets stay comfortable (`h-9` row actions, `h-10` theme toggle).

## Copy and product rules

- Sentence case, short, friendly (“Add customer”, not “ADD CUSTOMER”).
- No em dash (`—`) in UI strings; use period, comma, colon, parentheses, or hyphen.
- Use `/staff/` routes. This edition has no partner admin, customer portal, or public booking UI.

## Accessibility

- Text contrast ≥ 4.5:1. Keep essential muted copy at `text-gray-500` or darker in light mode.
- Never use the accent alone to convey state; pair with icon or label.
- Keep visible focus on shared controls. Icon-only buttons need `title` and `aria-label`, as sidebar, theme, and row actions already do.
- Dark mode remaps gray text through `app.scss`. New colors should still read in both themes.

## Do / Don't

Do:

- Use FontAwesome, teal utility classes, and Quikly Lite shared form/table/action components.
- Use whitespace and hairlines to group content.
- Handle loading, empty, and error states on data views.
- Keep one primary CTA per view region.
- Check both light and dark surfaces when changing color.

Don't:

- Add shadcn, Lucide, partner themeColors, ThemeContext, coral/Rausch, or Airbnb assets/fonts.
- Hard-code hosted BookQuikly blue (`#2563eb`) into staff UI.
- Use the brand fill for destructive or warning actions.
- Restyle the `gcal-*` calendar into a different visual system unless asked.
- Fight workspace rules (ReportTable, FormSelectWithSearch, FormInputNumber, ThemedFormActionButtons, Switch+Active).
- Nest bordered cards or zebra-stripe tables.

## Output expectations

When building or restyling UI:

1. State assumptions in one line (Inertia/React, Tailwind v4, teal classes remapped in light mode, light and dark already exist).
2. Produce complete TSX with Quikly Lite components and existing Tailwind utilities. Prefer the shared teal classes over scattered hex.
3. Include loading, empty, and error states for data views.
4. On review: flag hosted-SaaS leftovers (`themeColors`, `#2563eb`, menu aliases), Lucide/shadcn introductions, missing shared primitives, all-caps labels in new copy, and calendar chrome drift; then give the fixed code.

## Additional resources

- Token tables: [tokens.md](tokens.md)
- Theme: `inertia/lib/theme.ts`, `inertia/ui/components/ThemeToggle.tsx`, `inertia/css/app.scss`
- Shell: `inertia/layouts/StaffLayout.tsx`, `inertia/components/ResourcePages.tsx`
- Shared UI: `inertia/components/ReportTable.tsx`, `inertia/ui/forms/`, `inertia/ui/components/ThemedFormActionButtons.tsx`
