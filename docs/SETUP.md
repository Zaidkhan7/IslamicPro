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

## 4b. Mosque & halal food finder (Google Places via Edge Function)

The finder calls Google Places API (New) through the `places-search` Supabase Edge Function
(`supabase/functions/places-search`). The Places key lives only in Supabase secrets and never ships in the app.

1. **Google Cloud:** enable **Places API (New)**. Create a separate key for it:
   - API restrictions: **Places API (New) only**.
   - Application restrictions: none. The key is called from Supabase servers, whose IPs aren't fixed.
     Keeping the key secret is what protects it.
   - **Quotas:** cap *SearchNearbyRequest* and *SearchTextRequest* per day (APIs & Services → Places API (New) → Quotas).
     The cap is the hard limit on spend. Also set a **budget alert** in Billing.
2. **Supabase** (section 4 step 1 must be done so the app has `EXPO_PUBLIC_SUPABASE_URL` and the anon key):
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref>
   npx supabase secrets set GOOGLE_PLACES_API_KEY=<places key>
   npx supabase functions deploy places-search
   ```
   JWT verification stays on (the default), so only callers holding your project's anon key or a user session get through.
3. Restart `npx expo start` after changing `.env.local`.

**What the function enforces:** only `mosque` (Nearby Search, type `mosque`) and `halal` (Text Search "halal restaurant")
searches; radius must be 2, 5, 10 or 25 km; coordinates are rounded to 2 decimals (about 1 km) before they reach Google;
coordinates and results are never logged; best-effort limit of 20 requests a minute per IP.

**Cost:** the field mask is Pro-tier only (id, name, short address, location, Maps link, type label). Adding `rating`,
`userRatingCount` or `currentOpeningHours` to `FIELD_MASK` makes every call an Enterprise-tier request. Check the
Maps Platform pricing page before you do.

**Terms:** Google's Places policies don't allow storing place details, so results are cached in memory only (TanStack Query,
15 min). The "Results from Google Maps" attribution must stay visible on the list.

**Maps:** Android shows Google Maps (needs `GOOGLE_MAPS_ANDROID_API_KEY`, section 3). iOS shows Apple Maps. Web shows the
list only, and each row opens the place in Google Maps.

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
| Subscription provider and pricing | Premium |
