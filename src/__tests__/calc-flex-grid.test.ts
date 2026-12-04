import { calcFlexGrid } from '../flex-grid/calc-flex-grid';

const cells = (grid: ReturnType<typeof calcFlexGrid>) =>
  grid.gridItems.map(({ top, left, widthRatio, heightRatio }) => ({
    top,
    left,
    widthRatio,
    heightRatio,
  }));

describe('calcFlexGrid', () => {
  it('returns an empty grid for no data, sized to the column count', () => {
    expect(calcFlexGrid([], 4, 50)).toEqual({
      gridItems: [],
      totalHeight: 0,
      totalWidth: 200,
    });
  });

  it('fills a row left to right, then starts the next row at column 0', () => {
    const grid = calcFlexGrid([{}, {}, {}, {}], 3, 100);

    expect(cells(grid)).toEqual([
      { top: 0, left: 0, widthRatio: 1, heightRatio: 1 },
      { top: 0, left: 100, widthRatio: 1, heightRatio: 1 },
      { top: 0, left: 200, widthRatio: 1, heightRatio: 1 },
      { top: 100, left: 0, widthRatio: 1, heightRatio: 1 },
    ]);
    expect(grid.totalHeight).toBe(200);
    expect(grid.totalWidth).toBe(300);
  });

  it('skips past a tall tile from the row above', () => {
    const grid = calcFlexGrid([{ heightRatio: 2 }, {}, {}, {}], 3, 100);

    expect(cells(grid)[3]).toEqual({
      top: 100,
      left: 100,
      widthRatio: 1,
      heightRatio: 1,
    });
    expect(grid.totalHeight).toBe(200);
  });

  it('narrows a tile to the space left in the row when autoAdjustItemWidth is on', () => {
    const grid = calcFlexGrid([{}, { widthRatio: 3 }], 3, 100);

    expect(cells(grid)[1]).toEqual({
      top: 0,
      left: 100,
      widthRatio: 2,
      heightRatio: 1,
    });
  });

  it('keeps the requested width when autoAdjustItemWidth is off', () => {
    const grid = calcFlexGrid([{}, { widthRatio: 3 }], 3, 100, false);

    expect(cells(grid)[1]).toMatchObject({ left: 100, widthRatio: 3 });
    expect(grid.totalWidth).toBe(300);
  });

  it('grows taller than one screen for a long list', () => {
    const grid = calcFlexGrid(
      Array.from({ length: 30 }, () => ({})),
      3,
      100
    );

    expect(grid.totalHeight).toBe(1000);
    expect(cells(grid)[29]).toMatchObject({ top: 900, left: 200 });
  });

  it('keeps custom item fields on the output', () => {
    const grid = calcFlexGrid([{ id: 'x' } as any], 1, 50);

    expect(grid.gridItems[0]).toMatchObject({ id: 'x' });
  });
});
