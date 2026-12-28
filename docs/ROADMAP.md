# Implementation roadmap

Each milestone ends with: typecheck + lint + unit tests green, Android/iOS bundle export,
manual device pass (CHECKLIST.md), and an updated checklist.

## MVP

**Milestone 1: Daily core** ✅ (this release)
Foundation (theme, UI kit, i18n/RTL, storage, navigation), prayer times, adhan notifications,
Qibla (compass/map/AR), home dashboard, Islamic calendar, tasbih, adhkar module (seed).

**Milestone 2: Quran** (next)
- *Done:* Tanzil Uthmani text, English (Hilali & Khan), Urdu (Junagarhi) and Hindi (al-Umari), surah/para index and readers.
- *Decision needed:* Quran Foundation's permission to bundle the IndoPak text, more
  languages, tafsir, reciter audio licensing.
- Offline SQLite content DB with FTS: surah list, mushaf/ayah reader (Uthmani/IndoPak),
  translation clearly separated from the Arabic, transliteration, tafsir panel.
- Audio: `expo-audio` with background playback, per-ayah highlighting, downloads per surah.
- Bookmarks, last-read position, reading progress.
- The Arabic text is checked against the source checksum at build time (no hand-typed verses).

**Milestone 3: Accounts, sync and full adhkar**
Supabase auth (Apple/Google/email) with the session in SecureStore, settings/bookmarks/tasbih sync
(last-write-wins per record), reviewed content pipeline (`content_*` tables → offline cache), and
the full Hisn al-Muslim set after scholar review.

## Phase 2 (suggested order)

1. Prayer and habit tracker (on-device, gentle streaks) → 2. Ramadan tools and Ramadan mode →
3. Widgets (iOS WidgetKit and Android app widgets via config plugins) → 4. Asma ul Husna →
5. Zakat calculator (metal price provider) → 6. Hadith library → 7. Word-by-word and Hifz mode →
8. Travel mode and DND automation (Android only; iOS cannot toggle Focus programmatically, so it
offers a Shortcuts guide) → 9. Beginner path, Hajj and Umrah guides, articles → 10. Mosque and
halal finder (places provider) → 11. Premium tier (RevenueCat).

## Phase 3

Verse image sharing → group khatam → lectures and khutbah feeds → mosque announcements (admin CMS
and push) → kids mode with parent lock → smartwatch apps (native targets) → charity (partner
compliance) → scholar Q&A (moderation tooling) → sourced AI search and personalised daily verse
(retrieval over verified text only; never generates rulings; always cites).
