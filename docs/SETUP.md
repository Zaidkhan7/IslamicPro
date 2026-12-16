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

## 2. Adhan sounds (blocked until licensed audio is supplied)

Recordings of the adhan are performances and may be copyrighted. Use only recordings you have
written permission to redistribute.

1. Convert each recording to `.wav` and keep it **under 30 seconds** (iOS plays notification sounds
   for at most 30 s; longer files fall back to the default sound). A full-length adhan needs an
   in-app audio player instead. That is planned for a foreground "adhan screen".
2. Put the files in `assets/sounds/` (for example `adhan_makkah.wav`).
3. Add the paths to `app.config.ts` → `expo-notifications` plugin → `sounds`.
4. Register them in `src/features/notifications/sounds.ts`:
   ```ts
   export const MUEZZINS = [{ id: 'makkah', name: 'Makkah', file: 'adhan_makkah.wav' }];
   ```
5. Rebuild the native app. Sounds are bundled at build time.

## 3. Google Maps (Android map view)

1. In Google Cloud, enable **Maps SDK for Android**.
2. Create a key restricted to your package name and signing SHA-1 (debug, upload and Play App Signing).
3. Set `GOOGLE_MAPS_ANDROID_API_KEY` in `.env.local` and in EAS (`eas env:create`).

iOS uses Apple Maps and needs no key. Pricing: check the current Google Maps Platform pricing page.
The map view only loads tiles when opened.

## 4. Supabase (accounts and sync — milestone 3)

1. Create a project and copy the URL and **anon** key into `.env.local`.
2. `npx supabase link --project-ref <ref>` then `npx supabase db push` to apply `supabase/migrations`.
3. Configure the auth providers (Apple, Google, email) in the dashboard.
4. Never put the service-role key in the app. It belongs only in Edge Functions and the admin CMS.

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
