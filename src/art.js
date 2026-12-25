import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const geo = {
  box: new T.BoxGeometry(),
  soft: new RoundedBoxGeometry(1, 1, 1, 1, 0.12),
  ball: new T.SphereGeometry(0.5, 10, 7),
  rock: new T.DodecahedronGeometry(0.5),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 16),
  cone: new T.CylinderGeometry(0.025, 0.5, 1, 12),
  roof: new T.CylinderGeometry(0.25, 0.707, 1, 4).rotateY(Math.PI / 4),
  island: new T.CylinderGeometry(0.49, 0.5, 1, 80),
  ring: new T.TorusGeometry(0.45, 0.055, 7, 22).rotateX(Math.PI / 2),
  leaf: new T.OctahedronGeometry(0.5),
};
const mat = new T.MeshLambertMaterial();
const wood = 0xb86738,
  brown = 0x87432c,
  cream = 0xfff2ce,
  white = 0xfffefa,
  red = 0xff4939,
  yellow = 0xffbb0a,
  blue = 0x00a4bb,
  green = 0x099760,
  glass = 0x126682;

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function shape(
  g,
  type,
  color,
  x,
  y,
  z,
  w,
  h,
  d,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  const m = new T.Mesh(geo[type], mat);
  m.userData.tint = color;
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.rotation.set(rx, ry, rz, "YXZ");
  g.add(m);
  return m;
}
// Group repeated forms into a single draw per shape.
export function bake(g) {
  const bins = new Map();
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (o.isMesh) {
      if (!bins.has(o.geometry)) bins.set(o.geometry, []);
      bins.get(o.geometry).push(o);
    }
  });
  g.clear();
  bins.forEach((arr, geometry) => {
    const m = new T.InstancedMesh(geometry, mat, arr.length);
    arr.forEach((o, i) => {
      m.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      m.setColorAt(i, new T.Color(o.userData.tint));
    });
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  });
  return g;
}
const box = (g, ...args) => shape(g, "box", ...args),
  soft = (g, ...args) => shape(g, "soft", ...args),
  ball = (g, ...args) => shape(g, "ball", ...args),
  tube = (g, ...args) => shape(g, "tube", ...args);
export function palm(g, x, z, k = 1) {
  const a = group(g, x, 0, z);
  a.scale.setScalar(k);
  a.rotation.y = x + z;
  for (let i = 0; i < 9; i++) {
    tube(
      a,
      i % 2 ? wood : 0xba7437,
      0.34 * Math.sin(i * 0.2),
      0.19 + i * 0.35,
      0,
      0.46 - i * 0.023,
      0.4,
      0.46 - i * 0.023,
      0,
      0,
      -0.16 * Math.cos(i * 0.2),
    );
  }
  for (let i = 0; i < 10; i++) {
    const f = group(a, 0.33, 3.12, 0);
    f.rotation.y = i * 2.4;
    let h = i % 2 ? 0.4 : 0;
    const c = [0x08ab52, 0x63cb22, 0x149e39, 0x9bdf21][i % 4];
    shape(
      f,
      "leaf",
      c,
      0,
      0.25 + h * 0.3,
      0.66,
      0.86,
      0.34,
      1.85,
      -0.32 - h * 0.45,
    );
    shape(f, "leaf", c, 0, 0.23 + h, 1.45, 0.79, 0.24, 1.68, 0.42 - h * 0.5);
    shape(f, "leaf", c, 0, -0.2 + h, 1.99, 0.44, 0.18, 0.98, 0.95);
  }
  for (let i = 0; i < 3; i++)
    ball(
      a,
      brown,
      0.3 + 0.24 * Math.sin(i * 2),
      2.91,
      0.24 * Math.cos(i * 2),
      0.37,
      0.42,
      0.37,
    );
  bush(g, x, z, 0.72);
}
function bush(g, x, z, k) {
  for (let j = 0; j < 6; j++)
    shape(
      g,
      "rock",
      [green, 0x55b83f, 0x9cd52f][j % 3],
      x + Math.sin(j) * k * 0.45,
      k * 0.31,
      z + Math.cos(j) * k * 0.45,
      k * 0.94,
      k * (0.62 + 0.34 * Math.sin(j)),
      k * 0.83,
    );
  for (let j = 0; j < 4; j++)
    ball(
      g,
      j % 2 ? red : yellow,
      x + Math.sin(j * 7) * k * 0.55,
      k * 0.64,
      z + Math.cos(j * 7) * k * 0.5,
      0.2,
      0.15,
      0.2,
    );
}
export function umbrella(g, x, z, c, k = 1) {
  const a = group(g, x, 0, z);
  a.scale.setScalar(k);
  tube(a, cream, 0, 0.87, 0, 0.09, 1.8, 0.09);
  shape(a, "cone", c, 0, 1.73, 0, 2.18, 0.66, 2.18);
  for (let i = 0; i < 6; i++) {
    const b = group(a, 0, 0, 0);
    b.rotation.y = (i * Math.PI) / 3;
    shape(b, "leaf", white, 0, 1.73, 0.53, 0.35, 0.05, 1.33, 0.54);
  }
  ball(a, white, 0, 2.06, 0, 0.16, 0.16, 0.16);
  for (let v of [-1, 1]) {
    soft(a, cream, v * 0.61, 0.15, 0.71, 0.71, 0.22, 1.72);
    soft(a, c, v * 0.61, 0.28, 0.83, 0.58, 0.08, 1.36);
    soft(a, white, v * 0.61, 0.47, 0.22, 0.62, 0.15, 0.74, 0.54);
  }
}
function pier(g, x, z, n) {
  for (let i = 0; i < n; i++) {
    const zz = z + i * 0.48;
    box(g, [0xd88b4e, 0xeaaa69, 0xe59959][i % 3], x, 0.04, zz, 2.9, 0.2, 0.455);
    if (i % 3 === 0)
      for (let s of [-1, 1]) {
        tube(g, brown, x + s * 1.38, 0.12, zz, 0.21, 1.1, 0.21);
        tube(g, cream, x + s * 1.38, 0.6, zz, 0.23, 0.12, 0.23);
      }
  }
}
export function terrain(scene) {
  const g = group(scene);
  for (let [z, w, d] of [
    [0, 28, 21.6],
    [-18, 14.7, 9.8],
  ]) {
    for (let [delta, y, c] of [
      [5, -0.52, 0x27d4cd],
      [2.5, -0.45, 0x6fe7dc],
      [1.4, -0.39, 0xd0ffec],
      [0.98, -0.33, 0xf7d388],
      [0, -0.24, 0xffe39a],
    ]) {
      shape(g, "island", c, 0, y, z, w + delta, 0.48, d + delta);
    }
  }
  for (const [x, z, k] of [
    [-7, 0.1, 0.89],
    [7, 0.1, 0.89],
    [-3, 7.4, 0.68],
    [6.7, 7.2, 0.8],
    [-11, -2, 0.96],
    [11, -2, 0.95],
    [-4, -8.4, 0.88],
    [4, -8.5, 1],
    [0.1, -2.3, 0.67],
    [-6, -18, 0.82],
    [5.7, -18, 0.9],
    [0, -21, 0.82],
    [-7.2, 6, 0.72],
  ])
    palm(g, x, z, k);
  for (let i = 0; i < 56; i++) {
    let a = i * 2.4,
      x = Math.sin(a) * 13.48,
      z = Math.cos(a) * 10.42;
    if (Math.abs(x) < 2.5) continue;
    if (i % 4 === 0) bush(g, x, z, 0.42 + (i % 3) * 0.14);
    else
      shape(
        g,
        "rock",
        i % 3 ? 0xffca73 : 0xfffcde,
        x,
        0.02,
        z,
        0.21 + (i % 4) * 0.13,
        0.16,
        0.27,
        i,
      );
  }
  for (let x of [-5, 5]) umbrella(g, x, 5.6, x < 0 ? red : blue, 0.88);
  umbrella(g, -10, -2, blue, 0.73);
  umbrella(g, 10, -2, red, 0.73);
  pier(g, 0, 9.5, 10);
  for (let i = 0; i < 18; i++)
    box(g, 0xe4a25e, -4.25 + i * 0.5, 0.025, 2.77, 0.47, 0.06, 1.58);
  for (let i = 0; i < 18; i++)
    box(
      g,
      i % 2 ? 0xf7bd73 : 0xeeb06b,
      0,
      0.025,
      2 - i * 0.5,
      1.75,
      0.055,
      0.47,
    );
  for (let side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      let x = side * (1.45 + j * 1.55);
      bush(g, x, 4.4, 0.35);
    }
    for (let j = 0; j < 2; j++) {
      const x = side * (1.72 + 3.78 * j);
      tube(g, brown, x, 0.71, 3.58, 0.09, 1.44, 0.09);
      tube(g, glass, x, 1.46, 3.58, 0.32, 0.13, 0.32);
      ball(g, 0xffea85, x, 1.73, 3.58, 0.38, 0.51, 0.38);
      shape(g, "cone", glass, x, 2.02, 3.58, 0.46, 0.26, 0.46);
    }
  }
  // Flag and beach entrance
  const f = group(g, -3.8, 0, 4.15);
  tube(f, white, 0, 1.54, 0, 0.08, 3.12, 0.08);
  ball(f, yellow, 0, 3.13, 0, 0.15, 0.15, 0.15);
  for (let j = 0; j < 5; j++)
    box(f, j % 2 ? white : red, -0.77, 2.89 - j * 0.19, 0, 1.5, 0.19, 0.05);
  for (let j = 0; j < 13; j++)
    box(
      f,
      0x0756b6,
      -0.03 - j * 0.058,
      2.51,
      0.04,
      0.061,
      (0.95 * (13 - j)) / 13,
      0.03,
    );
  for (let j = 0; j < 5; j++)
    box(
      f,
      white,
      -0.26 + 0.065 * Math.cos(j * 1.257),
      2.51 + 0.065 * Math.sin(j * 1.257),
      0.07,
      0.075,
      0.15,
      0.03,
      0,
      0,
      j * 1.257,
    );
  for (let i = 0; i < 9; i++) {
    const x = (i % 2 ? -1 : 1) * (16 + (i % 4) * 1.7),
      z = 12 - i * 4;
    shape(g, "island", 0xffdc88, x, -0.18, z, 3.8, 0.5, 3.5);
    palm(g, x, z, 0.65);
  }
  return bake(g);
}
export function lot(g, i, l, staff) {
  const c = [
    red,
    0x09ba9b,
    blue,
    0xff6341,
    0x06a6d4,
    red,
    0xb679f4,
    yellow,
    wood,
    0xf95488,
    red,
  ][i];
  if (!l) {
    if (i === 8) {
      pier(g, 0, 1.98, 2);
      return;
    }
    if (i !== 1) {
      for (let d of [-1, 1]) {
        bush(g, d * 1.67, -0.9, 0.61);
        bush(g, d * 1.95, 0.31, 0.38);
      }
      umbrella(g, 0.35, -0.58, [red, blue, yellow][i % 3], 0.71);
      return;
    }
    soft(g, 0xf6cf82, 0, 0.025, 0, 4.5, 0.09, 3);
    for (let x of [-2.1, 2.1])
      for (let z of [-1.37, 1.37]) {
        box(g, wood, x, 0.28, z, 0.14, 0.54, 0.14);
        box(g, white, x, 0.57, z, 0.17, 0.1, 0.17);
        box(g, cream, x * 0.7, 0.12, z, 1.24, 0.1, 0.095);
        box(g, cream, x, 0.12, z * 0.6, 0.095, 0.1, 1);
      }
    for (let j = 0; j < 3; j++)
      box(g, wood, -1.25, 0.14 + j * 0.16, -0.62, 1.1, 0.15, 0.34, 0, 0.12 * j);
    return;
  }
  if (i === 8) {
    pier(g, 0, -3.22, 13);
    return;
  }
  if (i === 2 || i === 6) {
    soft(g, white, 0, 0.15, 0, 4.75, 0.4, 3.1);
    soft(g, blue, 0, 0.35, 0, 4.38, 0.15, 2.8);
    soft(g, 0x32e8ff, 0, 0.44, 0, 4.07, 0.04, 2.54);
    for (let n = 0; n < Math.min(4, l + 1); n++)
      shape(
        g,
        "ring",
        [red, yellow, white, green][n],
        (n - 1.5) * 0.81,
        0.56,
        0.52 * Math.cos(n * 3),
        0.84,
        1.8,
        0.84,
      );
    umbrella(g, -1.7, -1.1, c, 0.58);
    if (l >= 2) umbrella(g, 1.65, -1, c, 0.6);
  } else if (i === 1 || i === 3 || i === 9) {
    box(g, wood, 0, 0.15, 0, 4.5, 0.3, 2.62);
    for (let x of [-1.87, 1.87])
      for (let z of [-1, 1]) tube(g, brown, x, 1.17, z, 0.17, 2.3, 0.17);
    box(g, c, 0, 0.75, 0.77, 3.92, 1, 0.45);
    soft(g, cream, 0, 1.25, 0.77, 4.2, 0.16, 0.68);
    for (let j = 0; j < 7; j++) {
      tube(
        g,
        [red, green, yellow][j % 3],
        j * 0.45 - 1.4,
        1.44,
        0.77,
        0.18,
        0.28,
        0.18,
      );
    }
    for (let j = -2; j <= 2; j++) {
      tube(g, brown, j * 0.78, 0.34, 1.43, 0.12, 0.68, 0.12);
      tube(g, yellow, j * 0.78, 0.7, 1.43, 0.46, 0.14, 0.46);
    }
    for (let j = 0; j < 11; j++)
      box(
        g,
        j % 2 ? cream : c,
        j * 0.42 - 2.1,
        2.23,
        0,
        0.42,
        0.14,
        3.12,
        0.18,
      );
    if (l >= 2) for (let v of [-1, 1]) bush(g, 2.12 * v, 1, 0.51);
  } else if (i === 5 || i === 7) {
    box(g, wood, 0, 0.14, 0, 4.55, 0.23, 2.84);
    for (let j = -1; j <= 1; j++) {
      const a = group(g, j * 1.39, 0.18, 0);
      a.rotation.y = 0.24;
      soft(a, white, 0, 0.31, 0, 1.02, 0.55, 2.32);
      soft(a, j === 0 ? yellow : c, 0, 0.58, 0, 0.94, 0.3, 2);
      soft(a, glass, 0, 0.8, 0.33, 0.63, 0.53, 0.91);
      if (i === 7) {
        tube(a, cream, 0, 1.46, 0, 0.08, 2.5, 0.08);
        shape(a, "cone", white, 0.26, 1.81, 0, 0.93, 1.7, 0.13);
      }
    }
  } else {
    let floors = Math.min(5, (i === 0 ? 1 : 2) + Math.floor(l / 2));
    box(g, wood, 0, 0.11, 0, 4.65, 0.25, 3.18);
    for (let j = 0; j < floors; j++) {
      let y = 0.2 + j * 1.52;
      box(g, i === 0 ? 0xffc44a : cream, 0, y + 0.77, 0, 3.97, 1.55, 2.62);
      for (let x of [-1.26, 0, 1.26]) {
        box(g, white, x, y + 0.78, 1.35, 0.93, 1.26, 0.12);
        box(g, x === 0 ? glass : blue, x, y + 0.78, 1.43, 0.73, 1.07, 0.1);
        box(g, 0x81eee6, x - 0.17, y + 1, 1.5, 0.19, 0.54, 0.03, 0, 0, -0.21);
      }
      for (let x of [-1.94, 1.94]) {
        box(g, white, x, y + 0.77, 1.4, 0.17, 1.54, 0.19);
        box(g, glass, x * 1.04, y + 0.84, 0, 0.12, 0.9, 1.47);
      }
      box(g, white, 0, y + 1.54, 0, 4.47, 0.17, 3.12);
    }
    shape(g, "roof", c, 0, floors * 1.52 + 0.79, 0, 4.68, 1.1, 3.42);
    const y = floors * 1.52;
    soft(g, 0xff855e, 0, y + 1.38, 0, 1.81, 0.21, 1.29);
    for (let side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const f = k * 0.2;
        soft(
          g,
          i === 0 ? (k % 2 ? 0xf04b2e : 0xff6b3b) : c,
          0,
          y + 1.28 - f,
          side * (0.67 + f),
          1.93 + f * 2.56,
          0.15,
          0.38,
          side * 0.79,
        );
      }
      for (let j = 0; j < floors; j++) {
        const sy = j * 1.52;
        for (let d of [-1, 1])
          box(
            g,
            0x038778,
            1.26 * side + d * 0.48,
            0.99 + sy,
            1.53,
            0.17,
            1.03,
            0.12,
          );
        soft(g, 0xff773d, side * 1.26, 0.57 + sy, 1.57, 1, 0.22, 0.3);
        for (let j = 0; j < 4; j++)
          ball(
            g,
            j % 2 ? 0x0ac479 : 0xff4d84,
            side * 1.25 + 0.22 * j - 0.33,
            0.73 + sy,
            1.56,
            0.25,
            0.25,
            0.22,
          );
      }
      tube(g, white, side * 0.67, 0.92, 1.8, 0.12, 1.6, 0.12);
    }
    soft(g, cream, 0, 1.75, 1.64, 1.72, 0.18, 0.81, 0.14);
    soft(g, 0xca8055, 0, 0.2, 1.75, 1.62, 0.18, 0.4);
    for (let j = 0; j < 5; j++)
      ball(
        g,
        j % 2 ? yellow : white,
        -0.68 + j * 0.34,
        1.59,
        2,
        0.15,
        0.18,
        0.15,
      );

    for (let x of [-1.72, 1.72]) bush(g, x, 1.5, 0.5);
  }
  for (let j = 0; j < l; j++) {
    shape(
      g,
      "rock",
      yellow,
      -0.25 * (l - 1) + j * 0.5,
      0.29,
      1.62,
      0.33,
      0.33,
      0.33,
    );
  }
  if (staff) person(group(g, 1.88, 0.08, 1.97), 0x10c38e, 0.66, false);
}
export function person(a, c, k, hat = true, skin = 0xb96638) {
  a.scale.setScalar(k);
  for (let v of [-1, 1]) {
    soft(a, glass, v * 0.155, 0.32, 0, 0.23, 0.48, 0.27);
    soft(a, white, v * 0.155, 0.11, 0.06, 0.28, 0.21, 0.42);
    soft(a, skin, v * 0.42, 0.75, 0.06, 0.19, 0.49, 0.24);
    soft(a, c, v * 0.39, 0.95, 0, 0.24, 0.29, 0.33);
  }
  soft(a, c, 0, 0.83, 0, 0.7, 0.74, 0.47);
  soft(a, skin, 0, 1.45, 0, 0.87, 0.78, 0.76);
  for (let v of [-1, 1]) {
    ball(a, skin, 0.418 * v, 1.39, 0, 0.18, 0.24, 0.18);
    ball(a, 0xff8465, 0.264 * v, 1.36, 0.38, 0.108, 0.06, 0.044);
    ball(a, white, 0.165 * v, 1.524, 0.406, 0.045, 0.047, 0.04);
    soft(a, white, 0.13 * v, 1.09, 0.244, 0.18, 0.14, 0.04, 0, 0, 0.5 * v);
  }
  for (let v of [-1, 1])
    ball(a, 0x24202e, v * 0.17, 1.48, 0.38, 0.11, 0.17, 0.067);
  box(a, white, 0, 1.29, 0.39, 0.158, 0.046, 0.03);
  soft(a, 0x502339, 0, 1.755, -0.04, 0.84, 0.29, 0.78);
  if (hat) {
    tube(a, 0xffd165, 0, 1.87, 0, 1.18, 0.095, 1.18);
    tube(a, 0xffca49, 0, 2, 0, 0.77, 0.28, 0.77);
    tube(a, red, 0, 1.97, 0, 0.8, 0.09, 0.8);
  }
  for (let j = 0; j < 3; j++)
    box(a, cream, 0, 0.67 + 0.15 * j, 0.24, 0.05, 0.05, 0.02);
  return a;
}
export function boat(a, col) {
  soft(a, white, 0, 0.12, 0, 1.53, 0.64, 3.58);
  soft(a, col, 0, 0.44, 0, 1.48, 0.22, 3.34);
  soft(a, white, 0, 0.63, 0.2, 1.12, 0.47, 1.8);
  soft(a, glass, 0, 0.95, 0.09, 0.97, 0.38, 1.23);
  soft(a, white, 0, 1.18, 0.09, 1.26, 0.14, 1.59);
  for (let j = 0; j < 6; j++)
    ball(
      a,
      0xc4ffff,
      Math.sin(j) * 0.43,
      0,
      -2 - j * 0.53,
      1.25 - j * 0.15,
      0.08,
      0.8,
    );
  return bake(a);
}
