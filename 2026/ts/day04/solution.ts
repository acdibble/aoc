import { readDataFile, report } from '../util.ts';

const data = await readDataFile(import.meta.dirname);

const findBarcodeCost = (barcode: string) => {
  main: for (let i = 1; i <= barcode.length; i += 1) {
    const slice = barcode.slice(0, i).split('');

    for (let j = i; j < barcode.length; j += i) {
      const barcodeSlice = barcode.slice(j, j + i);

      for (let k = 0; k < barcodeSlice.length; k += 1) {
        if (barcodeSlice[k] === '?') {
          // do nothing
        } else if (slice[k] === '?') {
          slice[k] = barcodeSlice[k]!;
        } else if (slice[k] !== barcodeSlice[k]) {
          continue main;
        }
      }
    }

    return i;
  }

  throw new Error('unsolveable: ' + barcode);
};

report('part 1:', () => data.split('\n').reduce((acc, line) => acc + findBarcodeCost(line), 0));
report('part 2:', () => findBarcodeCost(data.replaceAll('\n', '')));
