# Project memory

## Product intent & audience

- Duolingo-style DET (Duolingo English Test) Ready practice portal.
- Target users: test-takers preparing for the Duolingo English Test.
- Core flows: browse practice cards by filter, start interactive practice questions, view answer feedback and next-question progression, take mock tests, see results, manage account.
- Monetization layer: free vs. premium (locked) practice cards with an upgrade dialog/banner.

## Brand personality & voice

- Friendly, gamified, encouraging — aligned with Duolingo's playful tone.
- Practice framed as progression; feedback is immediate and positive.

## Visual design & UX direction

- Two-column desktop layout: primary content (practice cards/filters) + secondary rail (upgrade banner, navigation, status).
- Responsive: collapses to single-column with mobile navigation on small screens.
- Practice cards categorized with filter tabs; premium/locked cards visually distinguished.
- Interactive practice flow with answer feedback states and next-question progression.
- Color direction: Duolingo-inspired greens as primary accent, with category colors for cards.
- Components: card grids, filter tabs, upgrade dialog/banner, bottom mobile nav, dashboard widgets, results views.
- Icons from lucide-react; no extra icon/UI-theme packages.
- Styling via Tailwind classes; imports via `@/` alias.

## Decisions, constraints & rationale

- Built on Vite + React + TypeScript starter.
- Supabase available in the project; a small public catalog drives practice cards dynamically rather than hard-coded lists.
- Screens implemented: portal/practice, dashboard, mock test, results, account.
- Upgrade interactions functional (dialog, locked states).
- All type-check, build, and lint passing; removed unused icon imports.
- No browser preview available in the environment; verified via checks only.

## Open questions & assumptions

- Image reference not directly accessible; layout inferred from described behavior and conversation context.
- Practice content and questions are mock/sample data; real DET-aligned content not confirmed.
- Premium gating is UI-only; actual payment/entitlement backend not implemented.
- Supabase catalog schema and remote data source assumed minimal/public.