import * as fs from 'node:fs/promises';
import * as path from 'node:path';

export const readDataFile = (basePath: string) =>
  fs.readFile(path.join(basePath, 'data.txt'), 'utf8').then((d) => d.trim());
