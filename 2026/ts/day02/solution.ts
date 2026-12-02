import assert from 'node:assert';
import { readDataFile } from '../util.ts';

const data = await readDataFile(import.meta.dirname);

const seq = 'roygbv';

const costMap = Object.fromEntries(
  [...seq].flatMap((ch, i) =>
    Array.from({ length: seq.length }, (_, j) => {
      let next = (j + i + 1) % seq.length;
      return [`${ch}-${seq[next]}`, j + 1];
    }),
  ),
);

const getCost = (a: string, b: string) => {
  const cost = costMap[`${a}-${b}`];
  assert(cost !== undefined);
  return cost;
};

const runProgram = (program: string) => {
  let current = 'r';
  let cost = 0;
  for (const ch of program) {
    cost += getCost(current, ch);
    current = ch;
  }
  return cost;
};

console.log('part 1:', runProgram(data));

const optimize = (program: string) => {
  const waypoints = [...program];
  let optimized = '';
  while (waypoints.length) {
    let current = 'r';
    const [next] = waypoints.reduce<[string, number]>(
      ([ch, cost], next) => {
        const newCost = getCost(current, next);
        if (newCost > cost) {
          return [next, newCost];
        }

        return [ch, cost];
      },
      ['', 0],
    );
    optimized += next;
    waypoints.splice(waypoints.indexOf(next), 1);
  }
  return optimized;
};

console.log('part 2:', runProgram(optimize(data)));
