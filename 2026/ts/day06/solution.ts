import {
  ensure,
  getVector,
  makeCoord,
  makeVector,
  readDataFile,
  translate,
  type Coord,
  type Vector,
} from '../util.ts';

const data = (await readDataFile(import.meta.dirname)).split('\n');

class Graph {
  private readonly edges: Map<string, Set<string>>;

  constructor(edges?: Map<string, Set<string>>) {
    this.edges = edges ?? new Map<string, Set<string>>();
  }

  addEdge(a: string, b: string) {
    this.edges.getOrInsertComputed(a, () => new Set()).add(b);
    this.edges.getOrInsertComputed(b, () => new Set()).add(a);
  }

  removeNode(node: string) {
    const neighbors = this.getEdges(node);
    this.edges.delete(node);
    for (const neighbor of neighbors) {
      this.edges.get(neighbor)?.delete(node);
    }
  }

  getEdges(node: string): ReadonlySet<string> {
    return ensure(this.edges.get(node));
  }

  entries() {
    return this.edges.entries();
  }

  findCorners(filter?: string[]) {
    return this.entries()
      .filter(([node, neighbors]) => neighbors.size === 2 && !filter?.includes(node))
      .map(([node]) => node)
      .toArray();
  }

  findShortestPath(a: string, b: string) {
    const queue: string[][] = [[a]];
    const cache = new Map([[a, 0]]);

    for (const path of queue) {
      const cost = path.length;
      const node = path.at(-1)!;
      for (const neighbor of this.getEdges(node)) {
        if (neighbor === b) {
          return [...path, neighbor];
        }
        if (cache.getOrInsert(neighbor, Infinity) > cost) {
          cache.set(neighbor, cost);
          queue.push([...path, neighbor]);
        }
      }
    }

    throw new Error('unreachable');
  }
}

const graph = new Graph();

for (const line of data) {
  const [value, neighbors] = line.split('-') as [string, string];
  for (const neighbor of neighbors.split(',')) {
    graph.addEdge(value, neighbor);
  }
}

const originalCorners = graph.findCorners();
let first = originalCorners.pop()!;
const distances = originalCorners.map((c) => graph.findShortestPath(first, c).length);
let second = distances[0]! < distances.at(-1)! ? originalCorners.shift()! : originalCorners.pop()!;
const coordinates = new Map<string, Coord>();

let corners = [first, second];
let lastANeighbors: ReadonlySet<string> | undefined;
let maxY = 0;
let maxX = 0;

for (let y = 0; corners.length === 2; y += 1) {
  let [a, b] = corners as [string, string];
  if (lastANeighbors) {
    if (!lastANeighbors.has(a)) {
      [a, b] = [b, a];
    }
  }
  lastANeighbors = structuredClone(graph.getEdges(a));
  const path = graph.findShortestPath(a, b);

  for (let x = 0; x < path.length; x += 1) {
    coordinates.set(path[x]!, makeCoord(x, y));
    graph.removeNode(path[x]!);
    maxX = Math.max(x, maxX);
  }

  corners = graph.findCorners(originalCorners);
  if (corners.length > 2) corners = originalCorners.splice(0, 2);
  maxY = y;
}

console.log(
  'part 1:',
  coordinates.entries().find(([, { x, y }]) => x === maxX / 2 && y === maxY / 2)?.[0],
);

type CoordTuple = [Coord, Coord, Coord];
const actual = [coordinates.get('1'), coordinates.get('2'), coordinates.get('3')] as CoordTuple;

const isTransposition = (a: Vector, b: Vector) => a.x === b.y && a.y === b.x;

const findSolution = (actual: CoordTuple) => {
  const expected = [makeCoord(47, 30), makeCoord(29, 59), makeCoord(56, 35)] as CoordTuple;
  const current = structuredClone(actual);

  const steps: ((point: Coord) => Coord)[] = [];

  if (current[0].x !== expected[0].x || current[0].y !== expected[0].y) {
    const translation = getVector(current[0], expected[0]);
    const transform = (coord: Coord) => translate(coord, translation);
    steps.push(transform);
    for (let i = 0; i < current.length; i += 1) {
      current[i] = transform(current[i]!);
    }
  }

  const expectedVector = getVector(expected[0], expected[1]);
  let actualVector = getVector(current[0], current[1]);

  if (isTransposition(expectedVector, actualVector)) {
    const transform = (coord: Coord) => {
      const vector = getVector(current[0], coord);
      const transposed = makeVector(vector.y, vector.x);
      return translate(current[0], transposed);
    };
    steps.push(transform);
    for (let i = 1; i < current.length; i += 1) {
      current[i] = transform(current[i]!);
    }
    actualVector = getVector(current[0], current[1]);
  }

  return steps;
};

console.log(
  'part 2:',
  findSolution(actual).reduce((coord, fn) => fn(coord), coordinates.get('2026')!),
);
