export const maze = [
  "S..#....",
  ".#.#.##.",
  ".#...#..",
  ".#####.#",
  "...#...E",
];
export function explore(grid) {
  const width = grid[0].length;
  const cells = grid.join("");
  const queue = [cells.indexOf("S")];
  const parent = new Map([[queue[0], null]]);
  for (const cell of queue) {
    if (cells[cell] === "E") {
      const path = [];
      for (let n = cell; n !== null; n = parent.get(n)) path.push(n);
      return { order: [...parent.keys()], path: path.reverse() };
    }
    for (const next of [cell + 1, cell + width, cell - 1, cell - width]) {
      if (
        Math.abs(next - cell) !== width &&
        Math.floor(next / width) !== Math.floor(cell / width)
      )
        continue;
      if (cells[next] && cells[next] !== "#" && !parent.has(next)) {
        parent.set(next, cell);
        queue.push(next);
      }
    }
  }
  return { order: [...parent.keys()], path: [] };
}
