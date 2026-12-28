import { router } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';

import { getDua, getHadith, type AyahKey, type DuaId, type HadithId } from '@/content/hajj/guides';
import { ayahIndex } from '@/features/quran/quran';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, spacing, useTheme } from '@/theme';
import { ArabicText, Card, Icon, Text } from '@/ui';

/** English content keeps its own direction when the app is in Arabic. */
const LTR = { writingDirection: 'ltr' } as const;

function openAyah(key: AyahKey) {
  const [surah, ayah] = key.split(':').map(Number);
  router.push({
    pathname: '/quran/[kind]/[id]',
    // `peek` keeps the reader's own place in "Continue Reading".
    params: { kind: 'surah', id: String(surah), translation: '1', at: String(ayahIndex(surah, ayah)), peek: '1' },
  });
}

/** Says where tapping the card leads, and whether the words themselves are in the Quran. */
function QuranLink({ ayah, exact }: { ayah: AyahKey; exact?: boolean }) {
  const { t } = useI18n();
  return (
    <View style={styles.link}>
      <Icon name="book-outline" size={16} color="primary" />
      <Text variant="caption" color="primary" style={styles.linkText}>
        {t(exact ? 'hajj.openAyah' : 'hajj.relatedAyah', { ayah })}
      </Text>
      <Icon name="chevron-forward" size={16} color="primary" />
    </View>
  );
}

export function DuaCard({ id }: { id: DuaId }) {
  const dua = getDua(id);
  const { t } = useI18n();
  return (
    <Card onPress={() => openAyah(dua.ayah)} accessibilityHint={t('hajj.opensQuran')} style={{ gap: spacing.sm }}>
      <ArabicText size={25} accessibilityLanguage="ar">
        {dua.arabic}
      </ArabicText>
      <Text style={[LTR, { fontStyle: 'italic' }]}>{dua.transliteration}</Text>
      <Text style={LTR}>{dua.meaning}</Text>
      {dua.note ? (
        <Text variant="caption" color="textMuted" style={LTR}>
          {dua.note}
        </Text>
      ) : null}
      <Text variant="caption" color="accent" style={styles.strong}>
        {dua.reference}
      </Text>
      <QuranLink ayah={dua.ayah} exact={dua.fromQuran} />
    </Card>
  );
}

export function HadithCard({ id }: { id: HadithId }) {
  const hadith = getHadith(id);
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Card padded={false}>
      <Pressable
        onPress={() => openAyah(hadith.ayah)}
        accessibilityRole="button"
        accessibilityHint={t('hajj.opensQuran')}
        style={({ pressed }) => [styles.hadith, pressed && { backgroundColor: colors.surfacePressed }]}>
        <Text variant="caption" color="accent" style={styles.strong}>
          {hadith.reference}
        </Text>
        <Text style={LTR}>{hadith.summary}</Text>
        <QuranLink ayah={hadith.ayah} />
      </Pressable>
      <Pressable
        onPress={() => void openBrowserAsync(`https://sunnah.com/${hadith.slug}`)}
        accessibilityRole="link"
        accessibilityLabel={`${t('hajj.readHadith')}: ${hadith.reference}`}
        style={({ pressed }) => [styles.web, { borderTopColor: colors.border }, pressed && { backgroundColor: colors.surfacePressed }]}>
        <Text variant="caption" color="textMuted" style={styles.linkText}>
          {t('hajj.readHadith')}
        </Text>
        <Icon name="open-outline" size={16} color="textMuted" />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingTop: spacing.xs },
  linkText: { flex: 1, fontWeight: '600' },
  strong: { fontWeight: '700' },
  hadith: { padding: spacing.lg, gap: spacing.sm },
  web: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, borderTopWidth: StyleSheet.hairlineWidth },
});
