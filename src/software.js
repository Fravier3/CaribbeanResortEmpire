// Fixed orthographic camera. Render the same instanced 3D meshes into
// reusable transparent sprites when a WebGL context isn't available.
import * as T from "three";
const sn = Math.sin(0.84),
  cs = Math.cos(0.84);
function raster(group, scale, angle = 0) {
  const model = new T.Matrix4().makeRotationY(angle).scale(group.scale);
  const mat = new T.Matrix4(),
    normal = new T.Matrix3(),
    pt = new T.Vector3(),
    n = new T.Vector3(),
    color = new T.Color();
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  const parts = [];
  for (const mesh of group.children) {
    if (!mesh.isInstancedMesh) continue;
    const {
      index,
      attributes: { position, normal: normals },
    } = mesh.geometry;
    for (let k = 0; k < mesh.count; k++) {
      mesh.getMatrixAt(k, mat);
      mat.premultiply(model);
      normal.getNormalMatrix(mat);
      mesh.getColorAt(k, color);
      color.convertLinearToSRGB();
      const data = new Float32Array(position.count * 4);
      for (let i = 0; i < position.count; i++) {
        pt.fromBufferAttribute(position, i).applyMatrix4(mat);
        n.fromBufferAttribute(normals, i).applyNormalMatrix(normal);
        const x = pt.x * scale,
          y = (pt.z * sn - pt.y * cs) * scale;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
        data[i * 4] = x;
        data[i * 4 + 1] = y;
        data[i * 4 + 2] = pt.y * sn + pt.z * cs;
        data[i * 4 + 3] =
          0.74 + 0.38 * Math.max(0, -0.44 * n.x + 0.84 * n.y + 0.29 * n.z);
      }
      parts.push({
        data,
        indices: index?.array,
        r: color.r * 255,
        g: color.g * 255,
        b: color.b * 255,
      });
    }
  }
  const image = document.createElement("canvas");
  const w = (image.width = Math.ceil(maxX - minX) + 2),
    h = (image.height = Math.ceil(maxY - minY) + 2);
  const ctx = image.getContext("2d"),
    im = ctx.createImageData(w, h),
    depth = new Float32Array(w * h).fill(-1e4);
  for (const { data: d, indices, r, g, b } of parts) {
    for (let i = 0; i < (indices?.length ?? d.length / 4); i += 3) {
      const a = (indices ? indices[i] : i) * 4,
        e = (indices ? indices[i + 1] : i + 1) * 4,
        f = (indices ? indices[i + 2] : i + 2) * 4;
      const x = d[a] - minX,
        y = d[a + 1] - minY,
        u = d[e] - d[a],
        v = d[e + 1] - d[a + 1],
        l = d[f] - d[a],
        m = d[f + 1] - d[a + 1],
        det = u * m - l * v;
      if (det >= -0.0001) continue;
      const right = Math.ceil(x + Math.max(0, u, l)),
        bottom = Math.ceil(y + Math.max(0, v, m));
      const left = Math.floor(x + Math.min(0, u, l)),
        top = Math.floor(y + Math.min(0, v, m));
      for (let py = top; py <= bottom; py++)
        for (let px = left; px <= right; px++) {
          const s = ((px - x) * m - (py - y) * l) / det,
            t = ((py - y) * u - (px - x) * v) / det,
            o = 1 - s - t;
          if (s < -0.00001 || t < -0.00001 || o < -0.00001) continue;
          const p = py * w + px,
            z = d[a + 2] * o + d[e + 2] * s + d[f + 2] * t;
          if (depth[p] > z) continue;
          depth[p] = z;
          const k = d[a + 3] * o + d[e + 3] * s + d[f + 3] * t;
          im.data[p * 4] = r * k;
          im.data[p * 4 + 1] = g * k;
          im.data[p * 4 + 2] = b * k;
          im.data[p * 4 + 3] = 255;
        }
    }
  }
  ctx.putImageData(im, 0, 0);
  return {
    image,
    x: minX / scale,
    y: minY / scale,
    w: w / scale,
    h: h / scale,
  };
}
export function software(canvas) {
  const c = canvas.getContext("2d"),
    cache = new WeakMap();
  let ratio = 1,
    w,
    h;
  function sprite(obj, x, y, angle = 0, terrain = false) {
    let variants = cache.get(obj);
    if (!variants) {
      variants = new Map();
      cache.set(obj, variants);
    }
    const i = Math.round((angle * 4) / Math.PI);
    if (!variants.has(i))
      variants.set(i, raster(obj, terrain ? 31 : 54, (i * Math.PI) / 4));
    const s = variants.get(i);
    c.drawImage(s.image, x + s.x, y + s.y, s.w, s.h);
  }
  function oval(x, y, r, fill) {
    c.beginPath();
    c.ellipse(x, y, r, r * sn, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  return {
    shadowMap: {},
    setPixelRatio(p) {
      ratio = p;
    },
    setSize(a, b) {
      w = a;
      h = b;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
    },
    draw({
      cam,
      x,
      z,
      t,
      land,
      buildings,
      boards,
      piles,
      tourists,
      launches,
      hero,
      arrow,
      ring,
      night,
    }) {
      const unit = w / (cam.right * 2);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.fillStyle = "#0aafcd";
      c.fillRect(0, 0, w, h);
      c.translate(w / 2 - x * unit, h / 2 - z * sn * unit);
      c.scale(unit, unit);
      c.fillStyle = "#adffff6b";
      for (let j = 0; j < 420; j++)
        c.fillRect(
          ((j * 17.1) % 69) - 34 + Math.sin(j + t) * 0.5,
          ((j * 35.7) % 57) - 31,
          0.36 + 0.22 * Math.sin(j + 2 * t),
          0.052,
        );
      sprite(land, 0, 0, 0, true);
      for (const boat of launches)
        sprite(boat, boat.position.x, boat.position.z * sn, boat.rotation.y);
      buildings.forEach((a, i) => {
        const { x, z } = a.position;
        sprite(a, x, z * sn);
        const board = boards[i];
        if (!board.visible) return;
        const px = board.position.x,
          py = board.position.z * sn - 0.12;
        oval(px, py, 0.83, "#fffbdf");
        oval(
          px,
          py,
          0.74,
          board.children[0].userData.col === 0x15d887 ? "#13c98e" : "#ffbe18",
        );
        if (piles[i].visible) sprite(piles[i], px, py);
      });
      if (ring.visible) {
        c.strokeStyle = "#fff263";
        c.lineWidth = 0.12;
        c.beginPath();
        c.ellipse(
          ring.position.x,
          ring.position.z * sn - 0.12,
          ring.scale.x,
          ring.scale.x * sn,
          0,
          0,
          7,
        );
        c.stroke();
      }
      for (const a of [...tourists, hero]) {
        if (!a.visible) continue;
        const { x, y, z } = a.position;
        oval(x + 0.1, z * sn, 0.43, "#77461955");
        if (a === hero) {
          sprite(a.children[0], x, z * sn - y * cs, a.rotation.y);
          if (a.children[1].visible) sprite(a.children[1], x, z * sn - 0.6);
        } else sprite(a, x, z * sn - y * cs, a.rotation.y);
      }
      sprite(
        arrow,
        arrow.position.x,
        arrow.position.z * sn - arrow.position.y * cs,
      );
      if (night) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = "rgba(22,31,104," + night * 0.5 + ")";
        c.fillRect(0, 0, canvas.width, canvas.height);
      }
    },
  };
}
