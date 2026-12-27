import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { JobDetail } from '../api/types';
import { colors } from '../theme';
import { formatDate } from '../utils/formatDate';
import { formatSalary } from '../utils/formatSalary';

const NOT_SPECIFIED = 'Belirtilmemiş';

export function JobDetails({ job }: { job: JobDetail }) {
  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>{job.title}</Text>
        <Text style={styles.company}>{job.company}</Text>
      </View>

      <Section title="İlan bilgileri">
        <InfoRow label="Şehir" value={job.city} />
        <InfoRow label="Çalışma şekli" value={job.workType} />
        <InfoRow
          label="Maaş aralığı"
          value={job.salaryRange ? formatSalary(job.salaryRange) : NOT_SPECIFIED}
        />
        <InfoRow label="Yayın tarihi" value={formatDate(job.postedAt)} />
      </Section>

      <Section title="Açıklama">
        <Text style={styles.body}>{job.description}</Text>
      </Section>

      <Section title="Aranan nitelikler">
        {job.requirements.length > 0 ? (
          job.requirements.map((requirement) => (
            <Text key={requirement} style={styles.body}>
              • {requirement}
            </Text>
          ))
        ) : (
          <Text style={styles.body}>{NOT_SPECIFIED}</Text>
        )}
      </Section>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  heading: { gap: 4 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  company: { fontSize: 16, color: colors.textMuted },
  section: {
    gap: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  label: { fontSize: 15, color: colors.textMuted },
  value: { flexShrink: 1, fontSize: 15, color: colors.text, textAlign: 'right' },
});
