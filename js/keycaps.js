// Centres of the 44 keycaps in the Blender model, in millimetres. The two
// wider keys keep their full travel even when pressed near either end.
const keyRows = [
  [-156, -88, -62, -9, 46, 78, 152, 179, 207],
  [-156, -91, -63, -33, -6, 22, 50, 79, 153, 180, 207],
  [-156, -102, -74, -46, -19, 8, 36, 63, 90, 153, 180, 207],
  [-120, -92, -64, -36, -8, 19, 46, 73, 101, 152, 179, 207],
];
export const keycaps = keyRows.flatMap((xs, row) =>
  xs.map((x) => ({
    x,
    y: [222, 249, 275, 302][row],
    w: x === -9 ? 76 : x === 78 ? 34 : 23,
  }))
);
export function keyAt(x, y) {
  return keycaps.findIndex((k) => Math.abs(x - k.x) <= k.w / 2 + 2 && Math.abs(y - k.y) <= 13.5);
}
