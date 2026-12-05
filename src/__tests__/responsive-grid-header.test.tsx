import React from 'react';
import { View } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ResponsiveGrid } from '../responsive-grid';

// One column, 50px rows: row i spans grid y [50i, 50i + 50)
const data = Array.from({ length: 40 }, (_, i) => ({ id: String(i) }));
const VIEWPORT = 200;
const HEADER = 250;

const renderGrid = async (
  props: Partial<React.ComponentProps<typeof ResponsiveGrid>> = {}
) => {
  await render(
    <ResponsiveGrid
      data={data}
      maxItemsPerColumn={1}
      itemUnitHeight={50}
      virtualizedBufferFactor={0.5}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <View testID={`row-${item.id}`} />}
      HeaderComponent={<View testID="header" />}
      {...props}
    />
  );
  await fireEvent(screen.getByTestId('responsive-grid-scroll'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 300, height: VIEWPORT } },
  });
  await fireEvent(screen.getByTestId('header'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 300, height: HEADER } },
  });
};

const scrollTo = async (y: number) => {
  await fireEvent.scroll(screen.getByTestId('responsive-grid-scroll'), {
    nativeEvent: {
      contentOffset: { x: 0, y },
      contentSize: { width: 300, height: HEADER + data.length * 50 },
      layoutMeasurement: { width: 300, height: VIEWPORT },
    },
  });
};

const renderedRows = () =>
  data
    .map((item) => item.id)
    .filter((id) => screen.queryByTestId(`row-${id}`) !== null)
    .map(Number);

describe('ResponsiveGrid with a header', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('renders the rows just below the header when scrolled to the top of the grid', async () => {
    await renderGrid();
    // The grid's first row now sits at the top of the viewport.
    // Visible: grid y 0-200, plus a 100px buffer each side
    await scrollTo(HEADER);

    expect(renderedRows()).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('renders the first rows under the header before any scrolling', async () => {
    await renderGrid();

    // Only the header fits in the 200px viewport; the 100px buffer below
    // it reaches grid y 0-50, which is the first row
    expect(renderedRows()).toEqual([0]);

    await scrollTo(100);
    // Viewport is grid y -150 to 50; the buffer extends it to grid y 150
    expect(renderedRows()).toEqual([0, 1, 2]);
  });

  it('calls onEndReached near the end of the content, counting the header', async () => {
    const onEndReached = jest.fn();
    await renderGrid({ onEndReached, onEndReachedThreshold: 0.5 });

    // Content is 250 + 2000 = 2250px. With a 200px viewport and a 100px
    // threshold, it should fire once the offset reaches 1950
    await scrollTo(1800);
    jest.advanceTimersByTime(100);
    expect(onEndReached).not.toHaveBeenCalled();

    await scrollTo(1950);
    expect(onEndReached).toHaveBeenCalledTimes(1);
  });
});
