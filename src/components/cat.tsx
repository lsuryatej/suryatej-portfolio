/** PixelCat, cell for cell from the app's own drawing code (CatSprite.swift), on its 32 by 32 grid. */
const INK = "#45362f", LIGHT = "#f7eddb", BASE = "#eddec7", SHADE = "#d9c4ab", PINK = "#f5b0b0", WHITE = "#fdfaf5";
type Cell = [x: number, y: number, w: number, h: number, colour: string];

/** A block with stepped corners, one strip per row. */
const block = (x: number, y: number, w: number, h: number, r: number, c: string): Cell[] =>
  Array.from({ length: h }, (_, row) => { const cut = Math.max(0, r - Math.min(row, h - 1 - row)); return [x + cut, y + row, w - cut * 2, 1, c]; });
const EARS = [[5, 9, 10], [6, 8, 11], [7, 8, 11], [8, 7, 12]];
const ears: Cell[] = [
  ...EARS.flatMap(([y, a, b]): Cell[] => [[a - 1, y - 1, b - a + 3, 3, INK], [30 - b, y - 1, b - a + 3, 3, INK]]),
  ...EARS.flatMap(([y, a, b]): Cell[] => [[a, y, b - a + 1, 1, BASE], [31 - b, y, b - a + 1, 1, BASE]]),
  [9, 7, 1, 2, PINK], [22, 7, 1, 2, PINK],
];
const TAIL = [[22, 27], [24, 26], [25, 24], [26, 22], [26, 20]];
const tail: Cell[] = [...TAIL.map(([x, y]): Cell => [x - 1, y - 1, 3, 3, INK]), ...TAIL.map(([x, y], i): Cell => [x, y, 1, 1, i > 2 ? SHADE : BASE])];
const body: Cell[] = [...block(8, 17, 16, 14, 3, INK), ...block(9, 18, 14, 13, 3, BASE), ...block(12, 22, 8, 8, 2, LIGHT)];
const head: Cell[] = [...block(5, 8, 22, 12, 3, INK), ...block(6, 9, 20, 10, 3, BASE), [11, 9, 10, 1, LIGHT]];
const face: Cell[] = [...block(10, 12, 4, 4, 1, WHITE), ...block(18, 12, 4, 4, 1, WHITE), [15, 16, 2, 1, PINK], [15, 17, 2, 1, INK], [14, 18, 1, 1, INK], [17, 18, 1, 1, INK]];

const draw = (cells: Cell[]) => cells.map(([x, y, w, h, c], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={c} />);

export default function Cat() {
  return (
    <div className="cat-floor">
      <svg className="cat" viewBox="0 0 32 32" shapeRendering="crispEdges" role="img" aria-label="PixelCat, a small cream pixel cat with pink ears">
        <g className="cat-body">
          <g className="cat-tail">{draw(tail)}</g>
          {draw(body)}
          <rect className="cat-paw" x="11" y="29" width="3" height="2" fill={SHADE} />
          <rect className="cat-paw other" x="18" y="29" width="3" height="2" fill={SHADE} />
          {draw(head)}{draw(ears)}{draw(face)}
          <g className="cat-eyes" fill={INK}><rect x="12" y="13" width="2" height="2" /><rect x="20" y="13" width="2" height="2" /></g>
        </g>
      </svg>
    </div>
  );
}
