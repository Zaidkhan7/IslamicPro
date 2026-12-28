# Setup and integrations

## 1. Local environment

- Node 20+ (tested with 22), npm 10+
- Android Studio (SDK and emulator) for `npx expo run:android`; Xcode on macOS for iOS
- Optional: `npx eas-cli@latest login` for cloud builds

```bash
npm install
cp .env.example .env.local
npx expo run:android      # first native build; afterwards `npx expo start`
```

## 2. Adhan sounds

Seven recordings ship in `assets/adhan` (full length, played in the app) and `assets/sounds` (30 s
notification sounds for iOS; Android alerts play the full files), all from Wikimedia Commons under CC BY, CC BY-SA, CC0 or public domain. Their
credits, licences and source pages are in `src/features/notifications/sounds.ts` and shown in the app.

Recordings of the adhan are performances and may be copyrighted. To add more, use only recordings
you have written permission to redistribute.

1. Put the full recording in `assets/adhan/<id>.mp3`.
2. Put a `.wav` clip of it **under 30 seconds** in `assets/sounds/adhan_<id>.wav` (iOS falls back to
   the default sound for longer files).
3. Add the id to `ADHAN_IDS` in `app.config.ts`.
4. Register it, with its credit and licence, in `src/features/notifications/sounds.ts`. Mark a Fajr
   adhan with `fajr: true`; it is then used at Fajr only.
5. Rebuild the native app. Sounds are bundled at build time.

## 3. Google Maps (Android map view)

1. In Google Cloud, enable **Maps SDK for Android**.
2. Create a key restricted to your package name and signing SHA-1 (debug, upload and Play App Signing).
3. Set `GOOGLE_MAPS_ANDROID_API_KEY` in `.env.local` and in EAS (`eas env:create`).

iOS uses Apple Maps and needs no key. Pricing: check the current Google Maps Platform pricing page.
The map view only loads tiles when opened.

## 4. Supabase (accounts and sync — milestone 3)

1. Create a project and copy the URL and **anon** key into `.env.local`.
2. `npx supabase link --project-ref <ref>` then `npx supabase db push --remote` to apply `supabase/migrations`.
3. Configure the auth providers (Apple, Google, email) in the dashboard.
4. Never put the service-role key in the app. It belongs only in Edge Functions and the admin CMS.

### AI Deen

1. Dashboard: Authentication > Sign In / Providers, turn on **Allow anonymous sign-ins**.
2. `node scripts/build-ask-seed.mjs` writes `supabase/seed.sql` (Quran and hadith; not in git).
3. `npx supabase db push --remote --include-seed` creates the tables and loads the texts.
4. `npx supabase functions deploy ask --use-api`.
5. Dashboard: Edge Functions > Secrets, add `ANTHROPIC_API_KEY`. Optional: `ASK_DAILY_LIMIT`
   (per user, 10) and `ASK_TOTAL_DAILY_LIMIT` (everyone together, 200), which caps the daily cost.
   Also set a monthly spend limit in the Anthropic Console.
6. Reported answers are in the `ask_reports` table.

Before public release: have a scholar review answers to a fixed set of test questions, name Anthropic
in the privacy policy and store privacy forms, and turn on CAPTCHA for anonymous sign-ins.

## 5. Android exact alarms

`SCHEDULE_EXACT_ALARM` is declared so prayer alerts fire on time. On Android 14+ it is not granted
by default; the notification settings screen asks for it. Google Play may ask you to justify it:
prayer alerts are time-critical, user-scheduled reminders.

## 6. Pending decisions (owner: product)

| Decision | Blocks |
|---|---|
| Brand name, bundle ID, icon, splash | Store builds |
| Quran text, translation, tafsir and audio sources and licences | Milestone 2 |
| Scholar reviewer(s) for adhkar, hadith and guides | Content release |
| Places provider for the halal/mosque finder | Phase 2 finder |
| Subscription provider and pricing | Premium |
