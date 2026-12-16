import { useI18n } from '@/i18n';
import { MessageState, Screen } from '@/ui';

/**
 * Quran is the next MVP milestone (text source, translations, audio, tafsir,
 * bookmarks). Until then this tab states that plainly rather than showing
 * mock content. See docs/ROADMAP.md → Milestone 2.
 */
export default function QuranScreen() {
  const { t } = useI18n();
  return (
    <Screen title={t('quran.title')}>
      <MessageState icon="book-outline" title={t('common.comingSoon')} body={t('common.plannedFor', { phase: 'MVP · Milestone 2' })} />
    </Screen>
  );
}
