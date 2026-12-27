import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { TabBar } from '../../components/TabBar';

type IconName = ComponentProps<typeof Ionicons>['name'];
type TabIconProps = { color: ColorValue; size: number };

// Sekme çubuğu rengi hep metin olarak verir; Ionicons'un tipi ColorValue'dan dar olduğu için dönüştürüyoruz.
function tabIcon(name: IconName) {
  return ({ color, size }: TabIconProps) => (
    <Ionicons name={name} color={color as string} size={size} />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      // Başlığı ekranlar kendisi çizer (CollapsingHeader), çünkü kaydırınca gizleniyor.
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'İlanlar', tabBarIcon: tabIcon('briefcase-outline') }}
      />
      <Tabs.Screen
        name="favorites"
        options={{ title: 'Favoriler', tabBarIcon: tabIcon('heart-outline') }}
      />
    </Tabs>
  );
}
