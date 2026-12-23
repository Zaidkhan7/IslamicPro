# Feature checklist

Legend: ✅ done · 🟡 partial · ⏳ pending · ⛔ blocked (external decision or asset needed)

Last updated: 2026-12-07 (milestone 1 + first Phase 2 features)

**On hold (by product decision, 2026-12-07):** adhan recordings, Quran sources, scholar reviewer, brand assets, Google Maps key. Work continues on features that need none of these.

## MVP

| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | Prayer times | ✅ | 12 methods, Shafi/Hanafi Asr, high-latitude rules, ±60 min adjustments, regional defaults, day navigation, midnight/last third. Unit-tested against Aladhan. |
| 2 | Adhan notifications | 🟡 | Per-prayer adhan/sound/vibrate/silent/off, pre-prayer reminders, Android channels, exact alarms, test alert. ⛔ **Muezzin recordings** need licensed audio files (see SETUP → Adhan sounds); the device sound is used until then. |
| 3 | Qibla compass | ✅ | Compass (true north, smooth unwrap, haptic on alignment, calibration hint), map (great-circle line), AR camera view. Android map needs `GOOGLE_MAPS_ANDROID_API_KEY`. |
| 4 | Home dashboard | ✅ | Next prayer card with live countdown and progress, Hijri and Gregorian date, Qibla/Tasbih/Calendar/Adhkar tiles, today's schedule with quick alert toggles. |
| 5 | Quran | ⏳ | Milestone 2. ⛔ Needs a decision on text, translation and audio sources and their licences (see ROADMAP). |
| 6 | Islamic calendar | ✅ | Umm al-Qura with ICU and a tabular fallback, ±2 day adjustment, month grid, events, two-way converter. |
| 7 | Dua and dhikr | 🟡 | Digital tasbih done. Adhkar module done with 7 cited seed entries. ⛔ The full Hisn al-Muslim set needs a reviewed content source and a scholar reviewer. |
| 8 | Offline-first | 🟡 | All milestone-1 features work offline. Quran and other content downloads arrive with milestone 2. |

## Phase 2

| Feature | Status | Notes |
|---|---|---|
| Prayer and habit tracker | ✅ | On time / late / made up per prayer, streaks that never break mid-day, 7-day view, on-time rate, optional silent evening nudge (off by default). No "missed" label. |
| Ramadan tools | ✅ | Suhoor/iftar countdown, Ramadan mode card on Home (only during Ramadan), full timetable, fasting log, make-up counter. Countdown to the next Ramadan otherwise. |
| Zakat calculator | 🟡 | Gold (by karat), silver, cash, bank, investments, business assets, receivables, debts. Gold or silver nisab with editable weights. ⛔ Live metal prices need a price provider (on hold), so prices are entered by hand. Methodology pending scholar review. |
| Mosque finder | ✅ | Google Places Nearby Search (type `mosque`) via the `places-search` Edge Function. List (distance, address, opens in Google Maps) and map tabs, 2/5/10/25 km radius. Needs Supabase + `GOOGLE_PLACES_API_KEY` secret (see SETUP → 4b). Web: list only. |
| Halal food finder | ✅ | Google Places Text Search "halal restaurant" via the same function. Same list/map tabs. Halal status is **not verified**, and the screen says so. |
| Asma ul Husna · Hajj and Umrah guides · Articles and daily verse · Widgets · Premium · Hifz · Word-by-word · Hadith library · DND automation · Travel mode · Beginner path | ⏳ | |

## Phase 3 (all ⏳)

Verse sharing as images · Recitation feedback · Charity and donations · Smartwatch apps ·
Family and kids mode · Lectures and podcasts · Group khatam · Mosque announcements ·
Scholar Q&A · Sourced AI search · Personalised daily verse

## Cross-cutting

| Item | Status |
|---|---|
| Light and dark themes, geometric patterns, Amiri Arabic font | ✅ |
| Arabic RTL, switchable at runtime | ✅ (UI strings: en, ar; others pending professional translation) |
| Accessibility: text scaling, Arabic scaling, 48 dp targets, screen-reader labels, live regions | ✅ (needs a TalkBack/VoiceOver pass on device) |
| Simple and advanced modes | ✅ (calculation settings) |
| Supabase schema with RLS | ✅ written · ⏳ not yet connected (auth/sync is milestone 3) |
| Unit tests (63) · typecheck · lint · expo-doctor · Android release bundle | ✅ |
| Production icons, splash, app name | ⛔ brand assets needed |

## Manual device test plan

Run on one recent and one low-end Android phone, and on an iPhone.

1. Fresh install → Home shows the location card → "Use my current location" → permission → times appear and the location label resolves.
2. Deny location → message shown → "Choose a city" works and times appear.
3. Profile → switch Arabic ↔ English → layout mirrors instantly and prayer names translate.
4. Prayer settings → change method or Asr → Home times change. Advanced mode shows adjustments; +5 min on Fajr shifts it.
5. Notifications → enable → "Send a test notification" arrives. Set Maghrib to 2 minutes from now via adjustments and confirm the alert fires with the app killed.
6. Android 12+: exact-alarm prompt appears when not granted.
7. Qibla compass: rotating the phone moves the dial smoothly with no 360° spin at north, and the device buzzes when aligned. Check against a known Qibla direction.
8. Qibla camera: the permission prompt appears and the arrow points correctly.
9. Tasbih: 33 taps → success haptic and round counter. Undo works across the round boundary. Kill and reopen → count is kept.
10. Calendar: today highlighted, events dotted, converter round-trips.
11. Airplane mode → everything above (except reverse geocoding and the map) still works.
12. Tracker: log today → streak and week dots update. Leave today half-logged → yesterday's streak is kept. Enable the evening nudge → it arrives an hour after Isha.
13. Ramadan: set Hijri adjustment so today falls in Ramadan (or test during Ramadan) → Home shows the Ramadan card and the countdown switches from suhoor to iftar at Fajr.
14. Zakat: enter a gold price and cash above nisab → 2.5% shown. Switch to silver basis → threshold changes. Kill and reopen → figures kept.
