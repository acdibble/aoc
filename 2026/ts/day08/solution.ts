import { readDataFile } from '../util.ts';

const data = (await readDataFile(import.meta.dirname)).split('\n');

const seed = data[0]?.split(': ')![1]!;
const start = Number(data[1]?.split(': ')![1]) - 1;
const length = Number(data[2]?.split(': ')![1]);

const summation = (n: number) => (n * (n + 1)) / 2;

const charAt = (seed: string, index: number) => {
  if (seed.length > index) return seed[index];

  let step = 0;
  let length = seed.length;

  while (length <= index) {
    step += 1;
    length = summation(step) + seed.length;
  }

  const previousLength = length - step;
  const offset = index - previousLength;
  const previousIndex = step - 1 + (step - 1 - offset);

  return charAt(seed, previousIndex);
};

const findPassword = (seed: string, start: number, length: number) =>
  Array.from({ length }, (_, i) => charAt(seed, start + i)).join('');

console.log('part 1:', findPassword(seed, start, length));
console.log('part 1:', findPassword(seed, start + 100000000000000, length));
