# Architecture

## Goals

1. **Correctness of religious data.** Times, dates and directions come from tested pure
   functions. Texts come from cited, scholar-reviewed sources.
2. **Offline-first.** Every daily-use feature works without a network or an account.
3. **Privacy.** Location stays on the device. No ads in sacred contexts. Exception: the mosque and
   halal finder sends a location rounded to about 1 km, through our `places-search` Edge Function, to
   Google Places when the user opens it. It is never logged or stored, and the screen discloses it.
4. **Scale by feature.** Each feature is a self-contained module that new team members can own.

## Search

`src/features/quran/search` runs on the phone. `finder.ts` works out what is meant (a place, a surah, a
subject from `topics.ts`, or a misspelt word), then ranks ayat, footnotes and hadith with `engine.ts` (words
and meaning). `topics.ts` lists passages only, never explanations; its tests check every reference. `answers.ts` holds
short answers to simple questions of fact, each with its sources; other questions go to AI Deen. Rebuild
the data with `scripts/build-quran-search.mjs` and `scripts/build-hadith.mjs`.

## Layers

```
┌──────────────────────────── src/app (routes) ────────────────────────────┐
│ Thin screens: compose UI components, call hooks. No business logic.      │
├──────────────────────────── src/features/<x> ─────────────────────────────┤
│ engine.ts / math.ts   pure, deterministic, unit-tested (no React, no I/O)│
│ store.ts              Zustand + persist (SQLite KV) — device state       │
│ hooks.ts              React bindings (memoised per day/minute)           │
│ service.ts            side effects (permissions, OS APIs, network)       │
│ components/           feature-specific UI                                 │
├──────────────────────────── src/ui + src/theme ──────────────────────────┤
│ Design system: tokens → primitives (Text, Card, Button, ListRow, …)       │
├──────────────────────────── src/lib ─────────────────────────────────────┤
│ storage (SQLite KV) · secure-storage (Keychain/Keystore) · supabase ·     │
│ format (Intl) · haptics                                                   │
└───────────────────────────────────────────────────────────────────────────┘
```

### State

| Kind | Tool | Examples |
|---|---|---|
| Device/user state | Zustand + `persist` → `expo-sqlite/kv-store` | settings, location, prayer method, alert prefs, tasbih |
| Secrets | `expo-secure-store` (chunked) | Supabase session |
| Server state | TanStack Query (`networkMode: offlineFirst`) | Quran/Hadith content, articles (upcoming) |
| Large content | `expo-sqlite` tables (upcoming) | Quran text, translations, hadith, with FTS |

### Prayer-time pipeline

`location store` + `prayer settings store` → `computeDay()` / `getPrayerWindow()` (Adhan library) →

- the UI hooks `useDaySchedule` and `usePrayerWindow`, memoised per day and per minute
- `planNotifications()` (pure) → `syncPrayerNotifications()`, which runs on app foreground and on
  any settings or location change. It plans the soonest 60 alerts (iOS allows 64 pending) and is serialised.

Regional defaults (country → method/madhab) apply until the user picks a method.

### Hijri calendar

Umm al-Qura via ICU (`Intl` with `islamic-umalqura`). A tabular-calendar fallback is used if the
engine lacks ICU calendar data. A user adjustment of ±2 days covers local moon sighting.
`fromHijri` inverts by searching around a tabular estimate, so the two directions always agree.

### Notifications

- Android channels per alert style (`prayer_sound`, `prayer_vibrate`, `prayer_silent`,
  `prayer_reminder`) and one channel per muezzin (`adhan_<id>`), because channel sounds are immutable.
- DATE triggers use `delivery: 'bestEffort'` (exact while-idle alarms when `SCHEDULE_EXACT_ALARM` is granted).
- Only identifiers prefixed `prayer:` are cancelled when re-planning.

### Internationalisation and RTL

- Typed dictionaries: a missing key is a compile error. English falls back per key.
- RTL is applied per tree (`direction` style plus Expo Router `LocaleProvider`), so switching
  between Arabic and LTR languages needs no restart. Directional icons mirror automatically.
- Arabic religious text always renders RTL in Amiri, whatever the UI language.

### Backend (Supabase)

See `supabase/migrations/0001_init.sql`:

- `profiles`, `user_settings` (versioned JSON), `quran_bookmarks`, `quran_reading_progress`,
  `prayer_logs`, `tasbih_totals`. RLS limits every row to its owner. `is_premium` is service-role only.
- `content_*` tables carry `source_refs[]`, `review_status` and `reviewed_by`. Clients can read
  only `approved` rows. A database check prevents approval without a named reviewer.
- `ask` Edge Function (AI Deen): the AI searches `ask_sources` (Quran and HadeethEnc hadith) and refers to
  passages by id. References it did not read are removed, answers without any are not shown, and the
  app displays the verified text itself. Questions are not stored, except in `ask_reports` when a user reports an answer.
- Planned: Edge Functions for the subscription webhook (RevenueCat or the store servers), the
  admin CMS (service role), and push fan-out for mosque announcements.

### Planned integration interfaces

Each external dependency sits behind a small interface in `src/features/<x>/service.ts`, so a
provider can be replaced without touching the UI.

| Feature | Interface (planned) | Candidate providers (verify licence and pricing before use) |
|---|---|---|
| Quran text/translations/tafsir | `QuranContentSource` | Tanzil text; QuranEnc.com translations; Quran Foundation API |
| Quran audio | `RecitationSource` | Per-reciter licensed CDN |
| Hadith | `HadithSource` | Licensed dataset, scholar-reviewed |
| Places (mosque/halal) | `PlacesProvider` | Google Places, Foursquare, OSM/Overpass (self-hosted) |
| Metal prices (zakat) | `MetalPriceProvider` | Commercial metals API |
| Payments | `BillingProvider` | RevenueCat / StoreKit 2 + Play Billing |
| Donations | `DonationProvider` | Registered charity partners (store-policy compliant) |
