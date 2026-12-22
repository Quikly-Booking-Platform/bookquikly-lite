# Quikly Lite admin design tokens

Source of truth: `inertia/css/app.scss`.  
Light/dark switching: `inertia/lib/theme.ts` (`html.dark`, `localStorage` key `quikly-theme`).  
There is no `ThemeContext`, no `_color_pallets.ts`, and no `--theme-color-*` variables in this repository.

Do not install Airbnb coral CSS variables. Do not claim Cereal, Circular, or Inter Variable. Body font is `Inter, ui-sans-serif, system-ui, sans-serif`.

## Brand

Staff markup uses Tailwind teal classes. Light mode remaps the accent to near-black.

| Token | Value | Typical use |
|---|---|---|
| `$brand` | `#111827` | Light-mode remap of `bg-teal-700` and `text-teal-800` |
| Light sidebar | `#111111` | Light-mode remap of `bg-slate-900` |
| Light sidebar hover | `#2a2a2a` | Light-mode remap of `hover:bg-slate-800` |
| Light selected fill | `#f3f4f6` | Light-mode remap of `bg-teal-50` |
| Dark selected fill | `#134e4a` | `.dark .bg-teal-50` |
| Dark accent text | `#5eead4` | `.dark .text-teal-800` |

Keep writing `bg-teal-700`, `text-teal-800`, and `bg-teal-50` on staff controls so `app.scss` can theme them.

## Light neutrals

| Role | Hex / class | Guidance |
|---|---|---|
| Page background | `#f5f5f5` | `body` in `app.scss` |
| Surface | `#ffffff` | `bg-white` |
| Subtle surface | `#f9fafb` | `bg-gray-50` |
| Text | `#111111` | body color; `text-gray-900` |
| Secondary text | Tailwind gray-500 / gray-600 | `text-gray-500`, `text-gray-600` |
| Hairline border | `#e5e7eb` | `border-gray-200` |
| Soft border | `#f3f4f6` | `border-gray-100` |
| Input border | `#d1d5db` | `border-gray-300` |

## Dark surfaces

| Role | Hex | Applied by |
|---|---|---|
| Page background | `#0f172a` | `.dark body` |
| Surface | `#1e293b` | `.dark .bg-white` |
| Subtle / muted fill | `#0f172a` | `.dark .bg-gray-50`, `.dark .bg-gray-100` |
| Text | `#e5e7eb` | `.dark body`, `.dark .text-gray-900` |
| Muted text | `#94a3b8` | `.dark .text-gray-500` through `text-gray-700` |
| Border | `#334155` | `.dark .border-gray-*` |

`.dark input`, `select`, and `textarea` use the dark page background and light text. Switch thumbs keep a white knob.

## Semantic colors

| Role | Guidance |
|---|---|
| Destructive | `text-red-600`; dark mode remaps to `#fca5a5`. Confirm danger stays on `ConfirmDialog`. |
| Success / warning | toast and status copy. Brand fill is not a status color. |
| Calendar events | existing `gcal-status-*` colors in `app.scss` |

## Calendar chrome

The staff calendar is a separate visual system. Keep these values when editing it:

| Token | Value |
|---|---|
| Shell border | `#dadce0` |
| Shell radius | `12px` |
| Ink | `#3c4043` |
| Hover fill | `#f1f3f4` |
| Title size | `22px`, weight `400` |

## Type

| Use | Guidance |
|---|---|
| Page title | `text-2xl font-semibold` |
| Section heading | `text-base font-semibold` or existing card titles |
| Body | `text-sm` on staff forms and tables; `text-base` sparingly |
| Caption / helper | `text-xs text-gray-500` or `text-sm text-gray-600` |

Sentence case in new copy. `ReportTable` headers currently use `text-xs font-semibold uppercase`; reuse the component rather than forking it.

## Spacing

| Context | Guidance |
|---|---|
| Staff page padding | `p-6` (`StaffLayout`) |
| Calendar page padding | `p-3` (`StaffLayout compact`) |
| Form card | `p-5` (`ResourceFormCard`) |
| Home KPI card | `p-5` |
| List search bar | `p-4` (`ResourceListPanel`) |
| Between home cards | `gap-4` |
| Sidebar width | `md:w-56`, collapsed `md:w-16` |

## Radius

| Token | Use |
|---|---|
| `rounded-md` | Inputs, primary buttons, Manage/Archive, nav links |
| `rounded-lg` | Settings tab strip, ReportTable |
| `rounded-xl` | List panels, form cards, home KPI cards |
| `rounded-full` | Switch, app mark, calendar mini-nav |

## Motion

Shared `Switch` uses `transition` on the thumb. Prefer that level of motion. Respect `prefers-reduced-motion`.

## Elevation

| Layer | Guidance |
|---|---|
| Static form / list card | Hairline border; existing list panel has no extra shadow |
| ReportTable | Existing `shadow` / `shadow-sm`; do not add heavier static shadows elsewhere |
| Dialog | Calendar `gcal-confirm` overlay |

## FontAwesome sizes

| Context | Classes |
|---|---|
| Dense nav / search | `h-3.5 w-3.5` |
| Default control | `h-4 w-4` |
| Theme toggle | `h-5 w-5` |

List Archive actions keep the text label `Archive`.
