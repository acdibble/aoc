import {
  makeCoord,
  makeVector,
  readDataFile,
  rotateCounterclockwise,
  translate,
  type Coord,
} from '../util.ts';

const data = (await readDataFile(import.meta.dirname))
  .split('\n')
  .map((l) => l.split(''))
  .flatMap((row, y) => row.flatMap((ch, x) => (ch === '#' ? [makeCoord(x, y)] : [])));

const coordToString = ({ x, y }: Coord): `${number},${number}` => `${x},${y}`;

const countSquares = (coords: Coord[], isCandiate?: (coord1: Coord, coord2: Coord) => boolean) => {
  const allPoints = new Set(coords.map(coordToString));
  const squares = new Set<string>();

  for (let i = 0; i < coords.length; i += 1) {
    const point1 = coords[i]!;

    for (let j = i + 1; j < coords.length; j += 1) {
      const point2 = coords[j]!;
      if (isCandiate && !isCandiate(point1, point2)) break;
      let vector = rotateCounterclockwise(makeVector(point2.x - point1.x, point2.y - point1.y));
      const point3 = translate(point2, vector);
      if (!allPoints.has(coordToString(point3))) continue;
      vector = rotateCounterclockwise(vector);
      const point4 = translate(point3, vector);
      if (!allPoints.has(coordToString(point4))) continue;
      squares.add([point1, point2, point3, point4].map(coordToString).sort().join(';'));
    }
  }

  return squares.size;
};

console.log(
  'part 1:',
  countSquares(data, (a, b) => a.y === b.y),
);
console.log('part 2:', countSquares(data));
