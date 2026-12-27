import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

import type { JobSummary } from '../api/types';
import { useIsFavorite, useToggleFavorite } from '../hooks/useFavorites';
import { colors } from '../theme';

export function FavoriteButton({ job }: { job: JobSummary }) {
  const isFavorite = useIsFavorite(job.id);
  const toggleFavorite = useToggleFavorite();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      onPress={() => toggleFavorite(job)}
      style={styles.button}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={24}
        color={isFavorite ? colors.favorite : colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
