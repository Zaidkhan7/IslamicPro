# Islamic App

A calm, premium, offline-first Islamic companion app for iOS and Android, built with
Expo (SDK 58), React Native, TypeScript and Expo Router. The feature scope and priorities
come from `Islamic_App_Feature_Specification.pdf` (34 features: MVP → Phase 2 → Phase 3).

**Status:** MVP milestone 1 is done (prayer times, adhan alerts, Qibla, home, calendar,
tasbih, adhkar seed). See [docs/CHECKLIST.md](docs/CHECKLIST.md) for what is done, pending or blocked.

## Quick start

```bash
npm install
cp .env.example .env.local        # optional for now; everything in milestone 1 runs without keys
npx expo start                    # then press "a" (Android) or "i" (iOS)
```

The app uses native modules that Expo Go does not fully cover (custom notification
sounds, maps on Android, exact alarms). For reliable testing, use a **development build**:

```bash
npx expo run:android              # local build (Android Studio + SDK required)
npx expo run:ios                  # macOS + Xcode required
# or in the cloud:
npx eas-cli@latest build --profile development --platform android
```

## Scripts

| Command | Purpose |
|---|---|
| `npm start` | Start the Metro dev server |
| `npm test` | Unit tests (Jest, `jest-expo` preset) |
| `npm run typecheck` | TypeScript, strict mode |
| `npm run lint` | ESLint (Expo config + React Compiler rules) |
| `npx expo-doctor` | Dependency/config health check |

Run `npm run typecheck && npm run lint && npm test` before every commit.

## Project layout

```
src/
  app/                 Expo Router routes (screens only — thin)
    (tabs)/            Home · Quran · Prayer · Discover · Profile
    settings/          Prayer calculation, notifications
  features/<name>/     Domain logic per feature: pure engine + store + hooks + components
  content/             Bundled, source-referenced religious content
  ui/                  Design-system components (Text, Card, Button, ListRow, …)
  theme/               Tokens (colour, spacing, type) + useTheme
  i18n/                Typed dictionaries (en, ar) + RTL handling
  lib/                 Storage, secure storage, Supabase client, formatting, haptics
supabase/migrations/   Postgres schema with Row Level Security
docs/                  Architecture, roadmap, checklist, setup, content policy
```

More detail is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Configuration and keys

All keys come from environment variables (`.env.local` locally, EAS environment variables in CI).
Nothing is hardcoded. See [.env.example](.env.example) and [docs/SETUP.md](docs/SETUP.md).

| Variable | Needed for | Required now? |
|---|---|---|
| `APP_NAME`, `APP_BUNDLE_ID` | Store identity | Before the first store build |
| `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Accounts and sync | No (planned) |
| `GOOGLE_MAPS_ANDROID_API_KEY` | Qibla map view on Android, mosque finder | Only for the Android map |

## Testing

- **Unit tests** cover the logic that must be correct: prayer-time engine (checked against the
  independent Aladhan implementation), Hijri conversion (checked day by day against ICU for
  1950–2060), notification planning (including the iOS 64-notification limit), Qibla maths and the tasbih counter.
- **Device testing** is still required for sensors, notifications and permissions. Use the manual
  checklist in [docs/CHECKLIST.md](docs/CHECKLIST.md#manual-device-test-plan).

## Deployment

1. Set `APP_NAME` and `APP_BUNDLE_ID`, and replace the placeholder icons and splash in `assets/`.
2. `npx eas-cli@latest init` to link an Expo project, then set env vars with `eas env:create`.
3. `npx eas-cli@latest build --profile production --platform all`
4. `npx eas-cli@latest submit --platform all`

Store notes: declare location (foreground only) and camera (Qibla AR) usage. On Google Play,
justify `SCHEDULE_EXACT_ALARM` for time-critical prayer alerts.

## Licence

No licence has been chosen yet; the scaffold's Expo template licence was removed. Add your own
before distributing. Third-party: Adhan (MIT), Amiri font (OFL 1.1).
