import { readDataFile, report } from '../util.ts';

const data = await readDataFile(import.meta.dirname);

const intDiv = (numerator: number, divisor: number) => Math.trunc(numerator / divisor);

const ops = data
  .matchAll(/\[(.+?)]/g)
  .map((m) => {
    const text = m[1]!;

    if (text.startsWith('*')) {
      const parsed = Number.parseInt(text.slice(1));
      return (value: number) => value * parsed;
    }

    if (text.startsWith('/')) {
      const parsed = Number.parseInt(text.slice(1));
      return (value: number) => intDiv(value, parsed);
    }

    if (text.includes('->')) {
      const [from, to] = text.split('->') as [string, string];
      return (value: number) => Number(value.toString().replaceAll(from, to));
    }

    if (text === 'bksp') {
      return (value: number) => intDiv(value, 10);
    }

    if (text === 'oct') {
      return (value: number) => Number(value.toString(8));
    }

    const parsed = Number.parseInt(text);
    return (value: number) => value * 10 + parsed;
  })
  .toArray();

const solve = (test: (acc: { value: number; depth: number; numbers: Set<number> }) => boolean) => {
  const numbers = new Set<number>();
  const queue = [{ value: 0, depth: 0 }];

  for (let current = queue.pop(); current; current = queue.pop()) {
    const { value, depth } = current;
    for (const op of ops) {
      const newValue = op(value);
      const newDepth = depth + 1;

      const next = { value: newValue, depth: newDepth, numbers };

      if (test(next)) {
        numbers.add(newValue);
        queue.push(next);
      }
    }
  }

  return numbers.values().reduce((a, b) => a + b, 0);
};

report('part 1:', () => solve(({ depth }) => depth <= 3));
report('part 2:', () => solve(({ value, numbers }) => value <= 9999 && !numbers.has(value)));
