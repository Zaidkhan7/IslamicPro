import { Text } from '@/ui';
import { useTheme } from '@/theme';

/** Splits text into words, marking those the query matched. */
export function Marked({ text, isMatch }: { text: string; isMatch?: (word: string) => boolean }) {
  const { colors } = useTheme();
  if (!isMatch) return text;
  return text.split(/(\s+)/).map((part, i) =>
    isMatch(part) ? (
      <Text key={i} style={{ backgroundColor: colors.highlight, fontWeight: '600' }}>
        {part}
      </Text>
    ) : (
      part
    ),
  );
}
