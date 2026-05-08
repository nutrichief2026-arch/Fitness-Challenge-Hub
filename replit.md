# DailyFit Challenge

A premium dark-theme fitness challenge mobile app built with Expo (React Native). Users join 100+ challenges, check in daily, track streaks, earn achievements, and view their progress through heatmaps.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo Router, React Native, Expo Go
- Storage: AsyncStorage (local, no backend needed for v1)
- Icons: @expo/vector-icons (Feather)
- Progress rings: react-native-svg (SVG circles with strokeDashoffset)
- Animation: react-native Animated API (celebration overlay)
- Haptics: expo-haptics on check-in

## Where things live

- `artifacts/mobile/` — the Expo mobile app
- `artifacts/mobile/data/challenges.ts` — 100 challenge definitions (id, category, difficulty, durationDays, unlockLevel)
- `artifacts/mobile/data/achievements.ts` — 16 achievement definitions
- `artifacts/mobile/context/AppContext.tsx` — all state + AsyncStorage persistence
- `artifacts/mobile/constants/colors.ts` — dark fitness theme (primary: #FF6B35, accent: #00D9B5, bg: #08080E)
- `artifacts/mobile/components/` — shared components (ProgressRing, ChallengeCard, HeatmapCalendar, etc.)
- `artifacts/mobile/app/(tabs)/` — 5 tab screens
- `artifacts/mobile/app/challenge/[id].tsx` — challenge detail + check-in screen

## Architecture decisions

- **No backend for v1**: all data persisted via AsyncStorage under key `@dailyfit_v1` as JSON
- **Dark theme always**: `useColors()` forced to always return dark palette (not system preference)
- **SVG progress rings**: react-native-svg Circles with `strokeDasharray`/`strokeDashoffset` for smooth rings
- **Unlock system**: challenges gated by `unlockLevel` (number of completed challenges required)
- **Achievement checking**: runs after every check-in, compares all conditions against current state

## Product

- 100 challenges across 15 categories (pushups, squats, running, yoga, meditation, sleep, etc.)
- Daily check-in with celebration animation + haptic feedback
- Streak tracking (current + longest)
- 16 unlockable achievements
- 16-week activity heatmap
- Weekly bar chart of activity
- 5 tabs: Home, Challenges, Progress, Awards, Profile

## User preferences

- Dark theme always (forced dark, not system adaptive)
- No emojis in UI
- Premium fitness aesthetic with orange (#FF6B35) as primary energy color

## Gotchas

- `hooks/useColors.ts` always returns dark palette — remove the forced override if system-adaptive mode is needed
- The challenge detail route `app/challenge/[id].tsx` uses `userChallenge.id` (not `challenge.id`) as the route param
- `userInterfaceStyle: "dark"` in app.json forces dark mode on native (iOS/Android) but not on web — hence the hook override

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
