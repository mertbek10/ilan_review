import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { queryClient } from '../api/queryClient';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Listeyi çekerek yenileme hareketi ancak bunun içinde çalışır. */}
      <GestureHandlerRootView>
        <StatusBar style="dark" />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="jobs/[id]" options={{ title: 'İlan Detayı' }} />
        </Stack>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
