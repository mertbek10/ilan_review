import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function JobListScreen() {
  return (
    <View style={styles.container}>
      <Text>İlanlar burada listelenecek.</Text>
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
