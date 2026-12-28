import type { Href } from 'expo-router';

import type { IconName } from '@/ui';

/**
 * Single source of truth for the 34 features in the specification
 * (Islamic_App_Feature_Specification.pdf). Drives the Discover tab and
 * mirrors docs/CHECKLIST.md. Status must be honest: only 'available'
 * features have working routes.
 */
export type Phase = 'MVP' | 'Phase 2' | 'Phase 3';
export type FeatureStatus = 'available' | 'partial' | 'planned';

export interface FeatureEntry {
  id: string;
  title: string;
  phase: Phase;
  status: FeatureStatus;
  icon: IconName;
  href?: Href;
  note?: string;
}

export const FEATURES: FeatureEntry[] = [
  // MVP
  { id: 'prayer-times', title: 'Prayer times', phase: 'MVP', status: 'available', icon: 'time-outline', href: '/prayer' },
  { id: 'adhan', title: 'Adhan notifications', phase: 'MVP', status: 'partial', icon: 'notifications-outline', href: '/settings/notifications', note: 'Adhan with the app closed needs an installed build' },
  { id: 'qibla', title: 'Qibla compass', phase: 'MVP', status: 'available', icon: 'compass-outline', href: '/qibla' },
  { id: 'home', title: 'Home dashboard', phase: 'MVP', status: 'available', icon: 'home-outline', href: '/' },
  { id: 'quran', title: 'Quran', phase: 'MVP', status: 'partial', icon: 'book-outline', href: '/quran', note: 'Arabic text with English, Urdu and Hindi translations and recitation; tafsir and bookmarks to follow' },
  { id: 'calendar', title: 'Islamic calendar', phase: 'MVP', status: 'available', icon: 'calendar-outline', href: '/calendar' },
  { id: 'dua', title: 'Dua & dhikr', phase: 'MVP', status: 'partial', icon: 'heart-outline', href: '/adhkar', note: 'Seed set; full Hisn al-Muslim pending reviewed content' },
  { id: 'tasbih', title: 'Digital tasbih', phase: 'MVP', status: 'available', icon: 'radio-button-on-outline', href: '/tasbih' },
  { id: 'offline', title: 'Offline-first mode', phase: 'MVP', status: 'partial', icon: 'cloud-offline-outline', note: 'All current features work offline' },
  // Phase 2
  { id: 'mosque-finder', title: 'Mosque finder', phase: 'Phase 2', status: 'available', icon: 'business-outline', href: '/finder/mosques', note: 'Google Places via the places-search Edge Function' },
  { id: 'halal-finder', title: 'Halal food finder', phase: 'Phase 2', status: 'available', icon: 'restaurant-outline', href: '/finder/halal', note: 'Google Places via the places-search Edge Function; halal status unverified' },
  { id: 'ramadan', title: 'Ramadan tools', phase: 'Phase 2', status: 'available', icon: 'moon-outline', href: '/ramadan' },
  { id: 'names', title: 'Asma ul Husna', phase: 'Phase 2', status: 'planned', icon: 'sparkles-outline' },
  { id: 'hajj', title: 'Hajj & Umrah guides', phase: 'Phase 2', status: 'partial', icon: 'walk-outline', href: '/hajj', note: 'Steps, duas and animations; scholar review and Arabic step text pending' },
  { id: 'articles', title: 'Articles & daily verse', phase: 'Phase 2', status: 'planned', icon: 'newspaper-outline' },
  { id: 'widgets', title: 'Home & lock-screen widgets', phase: 'Phase 2', status: 'planned', icon: 'apps-outline' },
  { id: 'premium', title: 'Premium', phase: 'Phase 2', status: 'planned', icon: 'diamond-outline' },
  { id: 'hifz', title: 'Hifz (memorisation)', phase: 'Phase 2', status: 'planned', icon: 'repeat-outline' },
  { id: 'wbw', title: 'Word-by-word Quran', phase: 'Phase 2', status: 'planned', icon: 'text-outline' },
  { id: 'tracker', title: 'Prayer & habit tracker', phase: 'Phase 2', status: 'available', icon: 'checkmark-done-outline', href: '/tracker' },
  { id: 'zakat', title: 'Zakat calculator', phase: 'Phase 2', status: 'partial', icon: 'calculator-outline', href: '/zakat', note: 'Live metal prices need a provider (on hold); prices entered manually' },
  { id: 'hadith', title: 'Hadith library', phase: 'Phase 2', status: 'planned', icon: 'library-outline' },
  { id: 'dnd', title: 'Do Not Disturb at prayer', phase: 'Phase 2', status: 'planned', icon: 'volume-mute-outline' },
  { id: 'travel', title: 'Travel mode', phase: 'Phase 2', status: 'planned', icon: 'airplane-outline' },
  { id: 'beginner', title: 'New Muslim path', phase: 'Phase 2', status: 'planned', icon: 'school-outline' },
  // Phase 3
  { id: 'share', title: 'Share verses as images', phase: 'Phase 3', status: 'planned', icon: 'share-social-outline' },
  { id: 'tajweed', title: 'Recitation feedback', phase: 'Phase 3', status: 'planned', icon: 'mic-outline' },
  { id: 'charity', title: 'Charity & donations', phase: 'Phase 3', status: 'planned', icon: 'gift-outline' },
  { id: 'watch', title: 'Apple Watch & Wear OS', phase: 'Phase 3', status: 'planned', icon: 'watch-outline' },
  { id: 'kids', title: 'Family & kids', phase: 'Phase 3', status: 'planned', icon: 'happy-outline' },
  { id: 'lectures', title: 'Lectures & khutbahs', phase: 'Phase 3', status: 'planned', icon: 'headset-outline' },
  { id: 'khatam', title: 'Group Quran completion', phase: 'Phase 3', status: 'planned', icon: 'people-outline' },
  { id: 'mosque-feed', title: 'Mosque announcements', phase: 'Phase 3', status: 'planned', icon: 'megaphone-outline' },
  { id: 'qa', title: 'Scholar Q&A', phase: 'Phase 3', status: 'planned', icon: 'chatbubbles-outline' },
  { id: 'ai-search', title: 'AI Deen (sourced answers)', phase: 'Phase 3', status: 'partial', icon: 'chatbubbles-outline', href: '/ask', note: 'Answers from the Quran and hadith with sources; fiqh sources and scholar review pending' },
  { id: 'daily-verse', title: 'Personalised daily verse', phase: 'Phase 3', status: 'planned', icon: 'sunny-outline' },
];
