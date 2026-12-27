import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { JobSummary } from '../api/types';
import { colors } from '../theme';
import { formatSalary } from '../utils/formatSalary';

/** memo: yeni sayfa yüklenince ekrandaki eski kartlar boşuna yeniden çizilmez. */
export const JobCard = memo(function JobCard({ job }: { job: JobSummary }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/jobs/${job.id}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Text style={styles.title} numberOfLines={2}>
        {job.title}
      </Text>
      <Text style={styles.company}>{job.company}</Text>
      <Text style={styles.info}>
        {job.city} · {job.workType}
      </Text>
      {job.salaryRange && <Text style={styles.salary}>{formatSalary(job.salaryRange)}</Text>}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    gap: 4,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.6 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  company: { fontSize: 15, color: colors.text },
  info: { fontSize: 14, color: colors.textMuted },
  salary: { fontSize: 14, fontWeight: '600', color: colors.salary },
});
