import Constants from 'expo-constants';

const API_PORT = 3000;

// Expo, uygulamayı geliştirme bilgisayarından yükler; API de aynı bilgisayarda çalışır.
// Bu yüzden adresi elle yazmak yerine Expo'nun bildiği adresten (ör. "192.168.1.105:8081") alıyoruz.
const devHost = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost}:${API_PORT}`;
