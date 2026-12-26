import { makeVector, readDataFile, translate, type Coord, type Vector } from '../util.ts';

const tiles = ['L', 'F', '7', 'J', '|', '-', '.', '#'] as const;

type Tile = (typeof tiles)[number];

const getCost = (tiles: Set<Tile>) => {
  if (tiles.size !== 1) return 0;
  const tile = tiles.values().next().value!;

  switch (tile) {
    case '#':
    case '.':
      throw new Error("shouldn't be in the set of tiles");
    case '|':
      return 2;
    case '-':
      return 3;
    case 'F':
      return 5;
    case '7':
      return 7;
    case 'L':
      return 11;
    case 'J':
      return 13;
  }
};

const cells = (await readDataFile(import.meta.dirname)).split('\n').map((l) =>
  l.split('').map((ch) => {
    if (ch === '#') return new Set<Tile>();
    if (ch === '.') return new Set(tiles.slice(0, -2));
    return new Set([ch as Tile]);
  }),
);

type Direction = 'U' | 'D' | 'L' | 'R';

const vectors: [Direction, Vector][] = [
  ['U', makeVector(0, -1)],
  ['D', makeVector(0, 1)],
  ['L', makeVector(-1, 0)],
  ['R', makeVector(1, 0)],
];

const tileDirections: Record<Direction, Set<Tile>> = {
  U: new Set(['|', 'L', 'J']),
  D: new Set(['|', 'F', '7']),
  L: new Set(['-', '7', 'J']),
  R: new Set(['-', 'L', 'F']),
};

const inverted: Record<Direction, Direction> = {
  U: 'D',
  D: 'U',
  L: 'R',
  R: 'L',
};

const propagate = () => {
  let changed = true;

  while (changed) {
    changed = false;

    for (let y = 0; y < cells.length; y += 1) {
      const line = cells[y]!;
      for (let x = 0; x < line.length; x += 1) {
        if (line[x]!.size === 1) continue;

        for (const [direction, vector] of vectors) {
          const tiles = tileDirections[direction];

          if (tiles.isDisjointFrom(line[x]!)) continue;

          const translated = translate({ x, y } as Coord, vector);
          const neighbor = cells[translated.y]?.[translated.x];
          const canConnect =
            !!neighbor && !tileDirections[inverted[direction]].isDisjointFrom(neighbor);
          const mustConnect =
            canConnect && neighbor.isSubsetOf(tileDirections[inverted[direction]]);

          if (mustConnect && !line[x]!.isSubsetOf(tiles)) {
            line[x] = line[x]!.intersection(tiles);
            changed = true;
          } else if (!canConnect) {
            line[x] = line[x]!.difference(tileDirections[direction]);
            changed = true;
          }
        }
      }
    }
  }
};

propagate();

console.log(
  'part 1:',
  cells.reduce(
    (lineAcc, line, y) =>
      line.reduce((acc, cell, x) => {
        const cost = getCost(cell);
        return acc + (1 + y + x * 1000) * cost;
      }, lineAcc),
    0,
  ),
);
