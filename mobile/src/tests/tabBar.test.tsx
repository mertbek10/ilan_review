import { fireEvent, render, screen } from '@testing-library/react-native';
import type { BottomTabBarProps } from 'expo-router/tabs';

import { TabBar } from '../components/TabBar';

test('seçili olmayan sekmeye basınca o sekmeye geçer, seçili olana basınca geçmez', async () => {
  const navigateToTab = jest.fn();
  const props = {
    state: { index: 0, routes: [{ key: 'a', name: 'index' }, { key: 'b', name: 'favorites' }] },
    descriptors: { a: { options: { title: 'İlanlar' } }, b: { options: { title: 'Favoriler' } } },
    emitter: { emit: () => ({ defaultPrevented: false }) },
    navigateToTab,
  } as unknown as BottomTabBarProps;
  await render(<TabBar {...props} />);

  expect(screen.getByRole('tab', { name: 'İlanlar' })).toBeSelected();
  await fireEvent.press(screen.getByRole('tab', { name: 'İlanlar' }));
  expect(navigateToTab).not.toHaveBeenCalled();

  await fireEvent.press(screen.getByRole('tab', { name: 'Favoriler' }));
  expect(navigateToTab).toHaveBeenCalledWith('b');
});
