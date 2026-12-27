import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../../api/client';
import { getJobs } from '../../api/jobs';

// Geçici: API bağlantısını görmek için. 4. parçada yerini gerçek listeye bırakacak.
export default function JobListScreen() {
  const [message, setMessage] = useState('Yükleniyor...');

  useEffect(() => {
    const controller = new AbortController();
    getJobs({ search: '', city: null }, 1, controller.signal)
      .then((result) => setMessage(`${result.totalCount} ilan bulundu`))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setMessage(error instanceof ApiError ? `Hata: ${error.kind}` : 'Beklenmeyen hata');
      });
    return () => controller.abort();
  }, []);

  return (
    <View style={styles.container}>
      <Text>{message}</Text>
      <Link href="/jobs/12" style={styles.link}>
        Örnek ilanı aç
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  link: { color: '#1D4ED8', padding: 12 },
});
