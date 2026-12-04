import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ResponsiveGrid } from '../responsive-grid';

const data = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

const renderGrid = async (style: ViewStyle, direction?: 'ltr' | 'rtl') => {
  await render(
    <ResponsiveGrid
      data={data}
      maxItemsPerColumn={3}
      itemUnitHeight={50}
      virtualization={false}
      direction={direction}
      style={style}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <View testID={`tile-${item.id}`} />}
    />
  );
};

// The scroll area sits inside the container's padding, so the width React
// Native reports for it is what the grid has to share between its columns
const layoutScrollArea = async (width: number) => {
  await fireEvent(screen.getByTestId('responsive-grid-scroll'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width, height: 600 } },
  });
};

const tileFrame = (id: string) =>
  StyleSheet.flatten(screen.getByTestId(`tile-${id}`).parent?.props.style);

describe('ResponsiveGrid sizing inside a padded container', () => {
  const cases: [string, ViewStyle][] = [
    ['no padding', {}],
    ['padding', { padding: 10 }],
    ['paddingHorizontal', { paddingHorizontal: 10 }],
    ['paddingLeft + paddingRight', { paddingLeft: 10, paddingRight: 10 }],
    ['one-sided paddingLeft', { paddingLeft: 20 }],
    ['padding overridden on one side', { padding: 10, paddingLeft: 30 }],
    ['paddingStart + paddingEnd', { paddingStart: 10, paddingEnd: 10 }],
    ['percentage padding', { paddingHorizontal: '5%' }],
  ];

  it.each(cases)(
    'splits the measured inner width evenly with %s',
    async (_name, style) => {
      await renderGrid(style);
      await layoutScrollArea(300);

      expect(tileFrame('a')).toMatchObject({ left: 0, width: 100 });
      expect(tileFrame('b')).toMatchObject({ left: 100, width: 100 });
      expect(tileFrame('c')).toMatchObject({ left: 200, width: 100 });
    }
  );

  it('mirrors columns from the right in rtl', async () => {
    await renderGrid({ paddingStart: 16, paddingEnd: 4 }, 'rtl');
    await layoutScrollArea(300);

    expect(tileFrame('a')).toMatchObject({ right: 0, width: 100 });
    expect(tileFrame('a')).not.toHaveProperty('left');
    expect(tileFrame('c')).toMatchObject({ right: 200, width: 100 });
  });

  it('re-flows when the measured width changes', async () => {
    await renderGrid({ paddingHorizontal: 12 });
    await layoutScrollArea(300);
    await layoutScrollArea(450);

    expect(tileFrame('c')).toMatchObject({ left: 300, width: 150 });
  });
});
