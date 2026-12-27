import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { JobSummary } from '../api/types';
import { colors } from '../theme';
import { formatRelativeDate } from '../utils/formatDate';
import { formatSalary } from '../utils/formatSalary';
import { FavoriteButton } from './FavoriteButton';

type Props = { job: JobSummary; isClosed?: boolean };

/** memo: yeni sayfa yüklenince ekrandaki eski kartlar boşuna yeniden çizilmez. */
export const JobCard = memo(function JobCard({ job, isClosed = false }: Props) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/jobs/${job.id}`)}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        {isClosed && <Text style={styles.closed}>Yayından kaldırıldı</Text>}
        <Text style={styles.title} numberOfLines={2}>
          {job.title}
        </Text>
        <Text style={styles.company}>{job.company}</Text>
        <Text style={styles.info}>
          {job.city} · {job.workType}
        </Text>
        {job.salaryRange && <Text style={styles.salary}>{formatSalary(job.salaryRange)}</Text>}
        <Text style={styles.date}>{formatRelativeDate(job.postedAt)}</Text>
      </Pressable>
      <FavoriteButton job={job} />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  content: { flex: 1, gap: 4, padding: 16, paddingRight: 0 },
  pressed: { opacity: 0.6 },
  closed: { fontSize: 14, fontWeight: '600', color: colors.closed },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  company: { fontSize: 15, color: colors.text },
  info: { fontSize: 14, color: colors.textMuted },
  date: { fontSize: 13, color: colors.textMuted },
  salary: { fontSize: 14, fontWeight: '600', color: colors.salary },
});
