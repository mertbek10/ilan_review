import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { RetryButton } from './RetryButton';

type Props = { title: string; description: string; onRetry?: () => void };

/** Ekranı kaplayan bilgi mesajı: hata ve boş sonuç durumları. */
export function StatusMessage({ title, description, onRetry }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {onRetry && <RetryButton onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'center' },
  description: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});
