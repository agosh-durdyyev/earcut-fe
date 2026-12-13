export type ContourPoint = { x: number; y: number };
type Vertex = ContourPoint & { neighbors: number[] };

const cases: readonly (readonly number[])[] = [
  [], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2],
  [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [1, 3], [0, 1], [3, 0], [],
];

/** Trace subpixel isocontours, including holes and shapes crossing screen edges.
 * The small density field determines geometry only: its pixels are never shown.
 */
export function liquidContours(
  rgba: Uint8ClampedArray, width: number, height: number, threshold = 118,
): ContourPoint[][] {
  const vertices = new Map<number, Vertex>();
  const stride = width + 2;
  const alpha = (x: number, y: number) => x < 0 || y < 0 || x >= width || y >= height
    ? 0 : rgba[(y * width + x) * 4 + 3];

  for (let y = -1; y < height; y++) {
    let tl = alpha(-1, y);
    let bl = alpha(-1, y + 1);
    for (let x = -1; x < width; x++) {
      const tr = alpha(x + 1, y);
      const br = alpha(x + 1, y + 1);
      const code = (tl >= threshold ? 1 : 0) | (tr >= threshold ? 2 : 0)
        | (br >= threshold ? 4 : 0) | (bl >= threshold ? 8 : 0);
      if (code !== 0 && code !== 15) {
        let edges = cases[code];
        // Resolve diagonal saddles from the cell's density, keeping topology
        // consistent when two droplets join or separate.
        if ((tl + tr + br + bl) * .25 >= threshold) {
          if (code === 5) edges = cases[10];
          else if (code === 10) edges = cases[5];
        }
        function vertex(edge: number) {
          let sx = x;
          let sy = y;
          let a = tl;
          let b = tr;
          const vertical = edge === 1 || edge === 3;
          if (edge === 1) { sx++; a = tr; b = br; }
          else if (edge === 2) { sy++; a = bl; b = br; }
          else if (edge === 3) { a = tl; b = bl; }
          const key = ((sy + 1) * stride + sx + 1) * 2 + (vertical ? 1 : 0);
          if (!vertices.has(key)) {
            const t = (threshold - a) / (b - a);
            vertices.set(key, {
              x: sx + .5 + (vertical ? 0 : t),
              y: sy + .5 + (vertical ? t : 0), neighbors: [],
            });
          }
          return key;
        }
        for (let i = 0; i < edges.length; i += 2) {
          const first = vertex(edges[i]);
          const second = vertex(edges[i + 1]);
          vertices.get(first)!.neighbors.push(second);
          vertices.get(second)!.neighbors.push(first);
        }
      }
      tl = tr;
      bl = br;
    }
  }

  const visited = new Set<number>();
  const contours: ContourPoint[][] = [];
  for (const [start] of vertices) {
    if (visited.has(start)) continue;
    const points: ContourPoint[] = [];
    let current = start;
    let previous = -1;
    do {
      const point = vertices.get(current)!;
      visited.add(current);
      points.push({ x: point.x, y: point.y });
      const next = point.neighbors[0] === previous ? point.neighbors[1] : point.neighbors[0];
      previous = current;
      current = next;
    } while (current !== undefined && current !== start && !visited.has(current));
    if (current === start && points.length >= 3) contours.push(points);
  }
  return contours;
}
