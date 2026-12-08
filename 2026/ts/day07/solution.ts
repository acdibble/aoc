import { z } from 'zod';
import assert from 'node:assert';
import {
  makeCoord,
  parseCoord,
  parseVector,
  readDataFile,
  stringifyPoint2D,
  type Point2D,
} from '../util.ts';

type Equation = {
  terms: Map<string, number>;
  constant: Point2D;
};

const data = (await readDataFile(import.meta.dirname)).split('\n');

console.time('system solved');

const equations: Equation[] = [];
for (const line of data) {
  let match = /^([A-Z]+) is at (.+)$/.exec(line);

  if (match) {
    const [, node, location] = match;
    const coord = parseCoord(location!);
    equations.push({
      terms: new Map([[node!, 1]]),
      constant: coord,
    });
    continue;
  }

  match = /^([A-Z]+) is (.+?) from ([A-Z]+)$/.exec(line);

  if (match) {
    const [, a, translation, b] = match;
    equations.push({
      terms: new Map([
        [a!, 1],
        [b!, -1],
      ]),
      constant: parseVector(translation!),
    });
    continue;
  }

  match = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/.exec(line);

  if (match) {
    const [, node, a, b] = match;
    equations.push({
      terms: new Map([
        [node!, 2],
        [a!, -1],
        [b!, -1],
      ]),
      constant: makeCoord(0, 0),
    });
    continue;
  }

  throw new Error('unreachable');
}

const pivots = new Map<string, Equation>();

const addScaled = (target: Equation, source: Equation, k: number) => {
  for (const [name, coef] of source.terms) {
    const next = (target.terms.get(name) ?? 0) + k * coef;
    if (next === 0) {
      target.terms.delete(name);
    } else {
      target.terms.set(name, next);
    }
  }
  target.constant = {
    x: target.constant.x + k * source.constant.x,
    y: target.constant.y + k * source.constant.y,
  };
};

const normalize = (equation: Equation): Equation => {
  assert(equation.terms.size === 1);
  const key = equation.terms.keys().next().value!;
  const value = equation.terms.get(key)!;
  assert(Math.abs(value) === 1);
  return {
    terms: new Map([[key, value * value]]),
    constant: {
      x: equation.constant.x * value,
      y: equation.constant.y * value,
    },
  };
};

for (const equation of equations) {
  const v = equation.terms.keys().find(() => true);
  if (!v) continue;
  pivots.set(v, equation);

  for (const other of equations) {
    if (other === equation) continue;
    const otherV = other.terms.get(v);
    if (otherV !== undefined) {
      const k = -otherV / equation.terms.get(v)!;
      addScaled(other, equation, k);
    }
  }
}
console.timeEnd('system solved');

const shovel = normalize(pivots.get('SHOVEL')!);
const x = normalize(pivots.get('X')!);

console.log('part 1:', stringifyPoint2D(shovel.constant));
console.log('part 2:', stringifyPoint2D(x.constant));
