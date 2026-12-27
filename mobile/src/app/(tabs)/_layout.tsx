import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

type IconName = ComponentProps<typeof Ionicons>['name'];
type TabIconProps = { color: ColorValue; size: number };

function tabIcon(name: IconName) {
  return ({ color, size }: TabIconProps) => (
    <Ionicons name={name} color={color ?? undefined} size={size} />
  );
}

export default function TabsLayout() {
  return (
    <Tabs>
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
