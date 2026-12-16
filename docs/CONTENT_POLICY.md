# Religious content policy

These rules are mandatory for all Quran, Hadith, dua and guide content, and for any AI feature.

1. **No hand-typed scripture.** Quran text is imported from a verified digital source and
   checked against that source's checksum in CI. Edits to Quranic text are never made by hand.
2. **Every item is cited.** Duas and hadith carry the collection and number (for example
   "Sahih Muslim 597"). Uncited content is not shipped.
3. **Scholar review gate.** Content is `draft → pending → approved` by a named reviewer
   (`scholar_reviewers`). The database rejects `approved` without a reviewer and timestamp. The app
   shows a notice while any bundled content is still pending.
4. **Translation is not the original.** Translations are labelled as translations and shown
   separately from the Arabic, with the translator named. The UI never presents a translation as the Quran itself.
5. **Contested observances are labelled neutrally** (for example "observed by many").
6. **AI features** (Phase 3) retrieve and quote verified text with links to the source. They never
   generate rulings (fatwa) or unsourced interpretations, and they say when no source matches.
7. **Corrections.** Each content screen will have "Report an issue". Reports go to the review queue,
   and fixes ship through content updates without needing an app release.
