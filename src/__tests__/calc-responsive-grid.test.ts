import { calcResponsiveGrid } from '../responsive-grid/calc-responsive-grid';

const boxes = (grid: ReturnType<typeof calcResponsiveGrid>) =>
  grid.gridItems.map(({ top, left, width, height }) => ({
    top,
    left,
    width,
    height,
  }));

describe('calcResponsiveGrid', () => {
  it('returns an empty grid for no data', () => {
    expect(calcResponsiveGrid([], 3, 300)).toEqual({
      gridItems: [],
      gridViewHeight: 0,
    });
  });

  it('fills a row left to right, then wraps to the shortest column', () => {
    const grid = calcResponsiveGrid([{}, {}, {}, {}], 3, 300);

    expect(boxes(grid)).toEqual([
      { top: 0, left: 0, width: 100, height: 100 },
      { top: 0, left: 100, width: 100, height: 100 },
      { top: 0, left: 200, width: 100, height: 100 },
      { top: 100, left: 0, width: 100, height: 100 },
    ]);
    expect(grid.gridViewHeight).toBe(200);
  });

  it('places small tiles beside a large tile until it is cleared', () => {
    const grid = calcResponsiveGrid(
      [{ widthRatio: 2, heightRatio: 2 }, {}, {}, {}],
      3,
      300
    );

    expect(boxes(grid)).toEqual([
      { top: 0, left: 0, width: 200, height: 200 },
      { top: 0, left: 200, width: 100, height: 100 },
      { top: 100, left: 200, width: 100, height: 100 },
      { top: 200, left: 0, width: 100, height: 100 },
    ]);
  });

  it('uses itemUnitHeight for row height instead of the column width', () => {
    const grid = calcResponsiveGrid([{}, { heightRatio: 3 }], 2, 300, 40);

    expect(boxes(grid)).toEqual([
      { top: 0, left: 0, width: 150, height: 40 },
      { top: 0, left: 150, width: 150, height: 120 },
    ]);
    expect(grid.gridViewHeight).toBe(120);
  });

  it('shrinks a tile that would overflow the row when autoAdjustItemWidth is on', () => {
    const grid = calcResponsiveGrid([{}, { widthRatio: 3 }], 3, 300);

    expect(boxes(grid)[1]).toEqual({
      top: 0,
      left: 100,
      width: 200,
      height: 100,
    });
    expect(grid.gridItems[1]).toMatchObject({ widthRatio: 3 });
  });

  it('keeps the requested width when autoAdjustItemWidth is off', () => {
    const grid = calcResponsiveGrid(
      [{}, { widthRatio: 3 }],
      3,
      300,
      undefined,
      false
    );

    expect(boxes(grid)[1]).toEqual({
      top: 0,
      left: 100,
      width: 300,
      height: 100,
    });
  });

  it('does not let a wide tile overlap a tall tile from the row above', () => {
    const grid = calcResponsiveGrid(
      [{ heightRatio: 2 }, {}, {}, { widthRatio: 3 }],
      3,
      300
    );

    expect(boxes(grid)[3]).toEqual({
      top: 100,
      left: 100,
      width: 200,
      height: 100,
    });
    expect(grid.gridViewHeight).toBe(200);
  });

  it('keeps custom item fields on the output', () => {
    const grid = calcResponsiveGrid([{ id: 'x', color: 'red' } as any], 1, 50);

    expect(grid.gridItems[0]).toMatchObject({ id: 'x', color: 'red' });
  });
});
