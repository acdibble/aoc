import { readDataFile } from '../util.ts';

const numbers = (await readDataFile(import.meta.dirname)).split('\n').map((v) => Number(v));

const frequencies = new Map<number, number>();

for (const num of numbers) {
  const current = frequencies.get(num) ?? 0;
  frequencies.set(num, current + 1);
}

const sorted = frequencies
  .entries()
  .toArray()
  .sort(([, a], [, b]) => b - a);

console.log(
  'part 1:',
  sorted.slice(0, 3).reduce((acc, [n]) => acc * n, 1),
);
console.log(
  'part 2:',
  sorted.slice(-3).reduce((acc, [n]) => acc * n, 1),
);
