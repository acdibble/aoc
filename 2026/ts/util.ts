import * as fs from 'node:fs/promises';
import * as path from 'node:path';

export const readDataFile = (basePath: string) =>
  fs.readFile(path.join(basePath, 'data.txt'), 'utf8').then((d) => d.trim());

export type Branded<T, B extends string> = T & { __brand: B };

export type Point2D = { x: number; y: number };
export type Coord = Branded<Point2D, 'coord'>;
export type Vector = Branded<Point2D, 'vector'>;

export const makeCoord = (x: number, y: number): Coord => ({ x, y }) as Coord;
export const getVector = (a: Coord, b: Coord): Vector => ({ x: b.x - a.x, y: b.y - a.y }) as Vector;
export const makeVector = (x: number, y: number): Vector => ({ x, y }) as Vector;

export const translate = (coord: Coord, vector: Vector) =>
  ({ x: coord.x + vector.x, y: coord.y + vector.y }) as Coord;

export const rotateCounterclockwise = ({ x, y }: Vector) => ({ x: -y, y: x }) as Vector;

export const report = <T>(label: string, cb: () => T, logResult = true): T => {
  const start = performance.now();
  const result = cb();
  const end = performance.now();
  console.log(label, ...(logResult ? [result] : []));
  console.log((end - start).toFixed(3), 'ms');
  return result;
};

export const ensure = <T>(value: T | null | undefined): T => {
  if (value == null) throw new Error();
  return value;
};
