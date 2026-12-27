import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createRef } from 'react';
import { Text, type FlatList } from 'react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { RefreshableList } from '../components/RefreshableList';

const onRefresh = jest.fn();

beforeEach(async () => {
  onRefresh.mockClear();
  await render(
    <GestureHandlerRootView>
      <RefreshableList
        testID="liste"
        listRef={createRef<FlatList<string>>()}
        topSpace={0}
        isRefreshing={false}
        onRefresh={onRefresh}
        data={['İlan']}
        renderItem={({ item }) => <Text>{item}</Text>}
      />
    </GestureHandlerRootView>,
  );
});

const pullDown = (translationY: number) =>
  act(() =>
    fireGestureHandler(getByGestureTestId('pull-to-refresh'), [
      { state: State.BEGAN, translationY: 0 },
      { state: State.ACTIVE, translationY: 10 },
      { state: State.ACTIVE, translationY },
      { state: State.END, translationY },
    ]),
  );

test('en üstteyken yeterince çekip bırakınca yenilenir', async () => {
  await pullDown(200);
  expect(onRefresh).toHaveBeenCalledTimes(1);
});

test('az çekip bırakınca yenilenmez', async () => {
  await pullDown(60);
  expect(onRefresh).not.toHaveBeenCalled();
});

test('liste ortasındayken aşağı çekmek yalnızca kaydırır', async () => {
  await fireEvent.scroll(screen.getByTestId('liste'), {
    nativeEvent: { contentOffset: { x: 0, y: 400 } },
  });
  await pullDown(200);
  expect(onRefresh).not.toHaveBeenCalled();
});
