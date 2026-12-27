import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { RetryButton } from './RetryButton';

type Props = { isLoading: boolean; isError: boolean; onRetry: () => void };

/** Listenin sonu: sıradaki sayfa yükleniyor ya da yüklenemedi. */
export function ListFooter({ isLoading, isError, onRetry }: Props) {
  if (isLoading) return <ActivityIndicator style={styles.container} color={colors.primary} />;
  if (!isError) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.message}>Devamı yüklenemedi.</Text>
      <RetryButton onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8, padding: 16 },
  message: { color: colors.textMuted },
});
