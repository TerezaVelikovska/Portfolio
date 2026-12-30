import { clamp, mix } from './motion.js';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const glass = [-0.1729, 0.3885, 1.1263]; // upper left of the inner bezel
const middle = [0.0008, 0.3885, 1.0129];
// Leave room to pan from the bean bag to the skateboard on tall phones.
const leftExtent = 0.49;
export const rightExtent = 0.505;
const paperCentre = [-0.123, 0.04, 0.7525];
const paperAngle = 0.136;
// Portrait sheet in metres, shared by the camera, hit area and still view.
export const paperWidth = 0.194056,
  paperHeight = 0.266827;
const deltaX = [0.3474, 0, 0];
const deltaY = [0, 0, -0.2268];
const across = [paperWidth * Math.cos(paperAngle), paperWidth * Math.sin(paperAngle), 0];
const down = [paperHeight * Math.sin(paperAngle), -paperHeight * Math.cos(paperAngle), 0];
const corner = paperCentre.map((v, i) => v - (across[i] + down[i]) / 2);

// Project both the 3D meshes and the interactive HTML from a single viewpoint.
export function roomCamera({ width, height, paperFit, inspecting, x, y, zoom, realtime }) {
  let still;
  // At rest aim just below the CRT, keeping the keyboard and desk in frame.
  const focal = Math.max(0.79 * height, Math.min(0.826 * width, 1.435 * height));
  const shift = (realtime ? 1 - zoom : 0) * Math.min(1, width / height);
  // A small horizontal drag on a narrow phone can reveal either end of the desk.
  const overflow = Math.max(0, (x > 0 ? rightExtent : leftExtent) * height - 0.5 * width);
  const slide = x * overflow * (1 - zoom);
  const start = [0.53 + x * 0.075 * shift, -1.945, 1.56 - y * 0.035 * shift];
  const aim = [0.012 + x * 0.057 * shift, 0.361, 0.87 - y * 0.039 * shift];
  const direction = aim.map((a, i) => a - start[i]);
  const distance = Math.hypot(...direction);
  const dir = direction.map((n) => n / distance);
  const go = realtime ? zoom : 0;
  // Tilt down to the sheet without losing the right axis at the vertical pole.
  const yaw = mix(Math.atan2(-dir[0], dir[1]), inspecting ? paperAngle : 0, go);
  const pitch = mix(Math.asin(-dir[2]), inspecting ? Math.PI / 2 : 0, go);
  const right = [Math.cos(yaw), Math.sin(yaw), 0];
  const forward = [-right[1] * Math.cos(pitch), right[0] * Math.cos(pitch), -Math.sin(pitch)];
  const up = [
    right[1] * forward[2],
    -right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ];
  const focus = inspecting ? paperCentre : middle;
  const end = inspecting
    ? focal / paperFit
    : Math.min((focal * 0.3474) / width, (focal * 0.2268) / height) * 0.935;
  const radius = distance * Math.pow(end / distance, go);
  const eye = aim.map((a, i) => mix(a, focus[i], go) - forward[i] * radius);
  const f = realtime ? focal : Math.max(focal, width * 0.75);
  const rows = [right, up, forward].map((axis) => [...axis, -dot(axis, eye)]);
  const [r, u, d] = rows;
  const matrix = [];
  for (let k = 0; k < 4; k++) {
    matrix.push(
      (r[k] * 2 * f - (realtime ? 2 * slide * d[k] : 0)) / width,
      (u[k] * 2 * f) / height,
      d[k] * 1.001 - (k === 3 ? 0.02 : 0),
      d[k]
    );
  }
  function project(point, vector = false) {
    const [a, b, z] = rows.map((row) => dot(row, point) + (vector ? 0 : row[3]));
    return [a * f + z * (width / 2 - (realtime ? slide : 0)), (z * height) / 2 - b * f, z];
  }
  const glassAxes = [project(glass), project(deltaX, true), project(deltaY, true)];
  const sheet = [project(corner), project(across, true), project(down, true)];
  let offsetX = 0,
    offsetY = 0,
    stillScale = 1;
  if (!realtime) {
    // The fallback is a still render made from this starting camera.
    const centre = project(focus);
    const scale = Math.pow(inspecting ? 1.65 : distance / end, zoom);
    // On ultrawide screens, leave space above the books when cropping the square still.
    const headroom = clamp(0.302 * f - 0.48 * height, 0, 0.05 * height);
    const tx = -slide - x * width * 0.032 * (1 - zoom),
      ty = (headroom - y * height * 0.032) * (1 - zoom);
    const ox = tx + (width / 2 - centre[0] / centre[2]) * scale * zoom;
    const oy = ty + (height / 2 - centre[1] / centre[2]) * scale * zoom;
    offsetX = ox;
    offsetY = oy;
    stillScale = scale;
    still = {
      width: f / 0.7 + 'px',
      transform: `translate(-50%,-50%) translate(${ox}px,${oy}px) scale(${scale})`,
    };
    for (const v of [...glassAxes, ...sheet]) {
      v[0] = (v[0] - width * 0.5 * v[2]) * scale + (width * 0.5 + ox) * v[2];
      v[1] = (v[1] - height * 0.5 * v[2]) * scale + (height * 0.5 + oy) * v[2];
    }
  }
  if (inspecting && !realtime) {
    // The still-image fallback lifts the sheet out of the same perspective.
    const w = paperWidth * paperFit,
      h = paperHeight * paperFit;
    const goal = [
      [(width - w) / 2, (height - h) / 2, 1],
      [w, 0, 0],
      [0, h, 0],
    ];
    const z = sheet[0][2];
    sheet.forEach((v, i) =>
      v.forEach((n, j) => {
        v[j] = mix(n / z, goal[i][j], zoom);
      })
    );
  }
  // Normalize the perspective transform, then fit the user's aspect ratio as
  // the bezel leaves the viewport. No change of document, no second boot.
  function transform(w, h, fit, [tl, dx, dy] = glassAxes) {
    const depth = tl[2];
    const factor = (1 - fit) / depth;
    const a = dx.map((v) => (v * factor) / w),
      b = dy.map((v) => (v * factor) / h);
    return (
      'matrix3d(' +
      [
        a[0] + fit,
        a[1],
        0,
        a[2],
        b[0],
        b[1] + fit,
        0,
        b[2],
        0,
        0,
        1,
        0,
        tl[0] * factor,
        tl[1] * factor,
        0,
        1,
      ].join(',') +
      ')'
    );
  }
  // Object controls share the room camera and the still image's pan offset.
  function place(node, origin, horizontal, vertical) {
    const axes = [project(origin), project(horizontal, true), project(vertical, true)];
    for (const v of axes) {
      v[0] = (v[0] - width * 0.5 * v[2]) * stillScale + (width * 0.5 + offsetX) * v[2];
      v[1] = (v[1] - height * 0.5 * v[2]) * stillScale + (height * 0.5 + offsetY) * v[2];
    }
    node.style.transform = transform(1, 1, 0, axes);
  }
  return {
    matrix,
    eye,
    transform,
    sheet,
    place,
    still,
    monitorTop: glassAxes[0][1] / glassAxes[0][2],
    glassWidth: Math.max(width, (height * deltaX[0]) / -deltaY[2]),
    paperFocus: inspecting ? zoom : 0,
  };
}
