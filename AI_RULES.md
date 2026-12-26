# ROMA VAULT — STRICT AI CODING RULES

## 1. Stack & Architecture

- Framework: Next.js App Router (`src/app/...`) with TypeScript (`strict: true`). NEVER use Pages Router (`pages/`).
- UI Library: `shadcn/ui` components from `@/components/ui/*` + `lucide-react` icons.
- Styling: Tailwind CSS v4 using ONLY the CSS variables defined in `src/app/globals.css`.

## 2. Roma Builders Brand Rules (NEVER VIOLATE)

- Aesthetic: "Architectural Executive Minimalism" — crisp pure white cards (`bg-card`) on light architectural canvas (`bg-background`).
- NEVER use dark-mode-only templates, purple/neon gradients, or generic SaaS blue (`bg-blue-600`).
- Primary actions: `bg-primary text-primary-foreground` (Roma Petrol Teal `#1A5362`).
- Executive / Admin authority accents: `--brand-gold` (`#C8A23E`).
- Active / Online / Encrypted status indicators: `--brand-olive` (`#7D9B3B`).
- Typography:
  - Headings: `font-display` (Outfit)
  - Body/UI: `font-sans` (IBM Plex Sans)
  - Passwords, IPs, Card Numbers, Account Nos., Serials, MACs: `font-mono` (JetBrains Mono)

## 3. Security & Zero-Cache UI Rules

- NEVER store tokens, passwords, card numbers, or session data in `localStorage`, `sessionStorage`, or IndexedDB.
- Sensitive fields MUST render masked by default (`••••••••`) and only reveal on explicit click with an auto-mask timer.

## 4. 100% Responsive Rules (Desktop + Tablet + Mobile)

- Mobile (`<768px`): NO horizontal page scroll (`overflow-x-hidden`). NEVER render dense multi-column HTML tables on mobile; switch to stacked cards (`hidden md:block` for tables, `block md:hidden` for mobile cards). All buttons/tap targets must be `min-h-11` on mobile.
- Tablet (`768px–1279px`): Collapsible icon rail or drawer navigation.
- Desktop (`>=1280px`): Fixed left sidebar (`w-64`) + spacious content canvas + right `Sheet` drawer for record inspection.

## 5. Discipline

- Edit ONLY the specific file requested. Do not rewrite unrelated files or invent new npm dependencies without asking.
