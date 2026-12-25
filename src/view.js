import { software } from "./software";
import * as T from "three";
import { bake, group, lot, terrain, person, shape, boat } from "./art";
import { lots, pad, opened } from "./economy";

export function view(canvas, s) {
  const context = canvas.getContext("webgl2", {
    antialias: true,
    powerPreference: "high-performance",
  });
  const r = context
    ? new T.WebGLRenderer({
        context,
        canvas,
        antialias: true,
        powerPreference: "high-performance",
      })
    : software(canvas);
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 160);
  const sky = new T.HemisphereLight(0xfffaff, 0xffdbc0, 1.88),
    sun = new T.DirectionalLight(0xfff2da, 2.05);
  scene.add(sky, sun, sun.target);
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.shadowMap.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -23,
    right: 23,
    top: 23,
    bottom: -23,
    near: 0.1,
    far: 80,
  });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.033;
  sun.position.set(-15, 29, 4);
  sun.target.position.set(0, 0, -6);
  const water = new T.Mesh(
    new T.PlaneGeometry(200, 200),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, light: { value: 1 } },
      vertexShader:
        "varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 p;uniform float time,light;
 void main(){
 float f=sin(p.x*1.3+p.y*2.+time)*.08+sin(p.y*3.-time)*.07;
 float v=sin(11.*p.y+time*2.+2.*sin(p.x*2.+p.y+time))+sin(3.*p.x+8.*p.y-time*2.);
 float h=clamp(min(length(p*vec2(.78,1.))-11.,length((p-vec2(0.,18.))*vec2(.75,1.))-5.)*.12+f,0.,1.);
 vec3 c=mix(vec3(.06,.83,.82),vec3(.012,.54,.8),h);
 c+=smoothstep(1.69,1.97,v)*.27;
 gl_FragColor=vec4(c*light,1.);
 }`,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.3;
  scene.add(water);
  const land = terrain(scene);
  const buildings = [],
    boards = [],
    piles = [];
  function build(i) {
    let old = buildings[i];
    if (old) {
      old.children.forEach((m) => m.dispose());
      scene.remove(old);
    }
    const [, x, z] = lots[i],
      b = s.sites[i],
      a = group(scene, x, 0, z);
    lot(a, i, b.level, b.staff);
    buildings[i] = bake(a);
    r.shadowMap.needsUpdate = true;
  }
  lots.forEach((_, i) => {
    build(i);
    const [x, z] = pad(i),
      p = group(scene, x, 0.19, z);
    shape(p, "tube", 0xfff7d8, 0, 0, 0, 1.65, 0.07, 1.65);
    shape(p, "tube", 0x12d88a, 0, 0.045, 0, 1.5, 0.06, 1.5);
    boards.push(bake(p));
    const pile = group(scene, x, 0.29, z);
    for (let j = 0; j < 4; j++) {
      shape(
        pile,
        "soft",
        0x08a44c,
        0,
        0.07 + j * 0.13,
        0,
        1,
        0.13,
        0.58,
        0,
        j * 0.1,
      );
      shape(
        pile,
        "box",
        0xffef8b,
        0,
        0.08 + j * 0.13,
        0,
        0.19,
        0.135,
        0.59,
        0,
        j * 0.1,
      );
    }
    piles.push(bake(pile));
  });
  const client = group(scene);
  person(client, 0xe72983, 0.97, false, 0xfbaf7c);
  shape(client, "soft", 0xffb309, 0.66, 0.46, 0.14, 0.52, 0.72, 0.52);
  shape(client, "soft", 0x603241, 0.66, 0.87, 0.14, 0.27, 0.14, 0.11);
  shape(client, "soft", 0xfff3d5, 0.66, 0.46, 0.14, 0.14, 0.74, 0.55);
  shape(client, "ball", 0x552231, 0, 2, -0.08, 0.56, 0.48, 0.54);
  bake(client);
  const yaw = context ? 0.34 : 0;
  const hero = group(scene);
  bake(person(group(hero), 0xff4c26, 1.04));
  const cash = group(hero, 0, 0.73, -0.39);
  for (let j = 0; j < 6; j++) {
    shape(cash, "soft", 0x28c360, 0, j * 0.11, 0, 0.77, 0.105, 0.41);
    shape(cash, "box", 0xffedbc, 0, j * 0.11 + 0.01, 0, 0.15, 0.109, 0.42);
  }
  bake(cash);
  const tourists = Array.from({ length: 14 }, (_, i) =>
    bake(
      person(
        group(scene),
        [0xf15783, 0x07bdd0, 0x903bd3, 0xffcc19][i % 4],
        0.59,
        i % 3 === 0,
        [0x894027, 0xef9a5c, 0xffb784][i % 3],
      ),
    ),
  );
  const launches = [boat(group(scene), 0xff5629), boat(group(scene), 0x16bed8)];
  const ring = new T.Mesh(
    new T.RingGeometry(0.96, 1.08, 32),
    new T.MeshBasicMaterial({ color: 0xfffe64, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  const arrow = group(scene);
  shape(arrow, "cone", 0xffd128, 0, 0, 0, 0.58, 0.47, 0.58, Math.PI);
  bake(arrow);
  const v = new T.Vector3();
  let w,
    h,
    angle = 0.64,
    zoom = 1,
    x = s.x,
    z = s.z - 1.5,
    heading = 0;
  function resize() {
    w = innerWidth;
    h = innerHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    r.setSize(w, h, false);
    let span = Math.max(11.6, Math.min(30, (17 * w) / h)) * zoom;
    if (h < 500 && w > h) span = Math.min(33, (13 * w) / h) * zoom;
    cam.right = span / 2;
    cam.left = -cam.right;
    cam.top = (span * h) / w / 2;
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);
  function project(x, y, z) {
    v.set(x, y, z).project(cam);
    return [((v.x + 1) * w) / 2, ((1 - v.y) * h) / 2];
  }
  function ground(a, b) {
    return [
      x +
        ((2 * a) / w - 1) * cam.right * Math.cos(yaw) +
        ((((2 * b) / h - 1) * cam.top) / Math.sin(angle)) * Math.sin(yaw),
      z -
        ((2 * a) / w - 1) * cam.right * Math.sin(yaw) +
        ((((2 * b) / h - 1) * cam.top) / Math.sin(angle)) * Math.cos(yaw),
    ];
  }
  for (const actor of [client, hero, arrow, ...tourists, ...launches])
    actor.traverse((a) => (a.castShadow = false));
  const shade = group(scene);
  shape(shade, "tube", 0xc89055, 0, 0, 0, 1.12, 0.03, 0.76);
  bake(shade);
  shade.children[0].castShadow = false;
  function frame(dt, walking, target, haul) {
    let t = s.time;
    let k = 1 - Math.exp(-dt * 6);
    x += (s.x - x) * k;
    z += (s.z - (h < 500 ? 0.65 : 1.65) - z) * k;
    cam.position.set(
      x + 50 * Math.cos(angle) * Math.sin(yaw),
      50 * Math.sin(angle),
      z + 50 * Math.cos(angle) * Math.cos(yaw),
    );
    cam.lookAt(x, 0, z);
    shade.position.set(s.x, 0.11, s.z);
    hero.position.set(
      s.x,
      0.2 +
        (walking ? 0.12 * Math.abs(Math.sin(t * 11)) : 0.023 * Math.sin(3 * t)),
      s.z,
    );
    if (walking) heading = Math.atan2(walking[0], walking[1]);
    hero.rotation.y = heading;
    hero.rotation.z = walking ? 0.085 * Math.sin(12 * t) : 0;
    cash.visible = haul > 0;
    client.visible = s.escort || target === 11;
    const tx = s.escort ? s.x - 1 : 3,
      tz = s.escort ? s.z + 0.45 : 5;
    client.position.set(
      tx,
      0.12 + Math.abs(Math.sin(t * 6)) * (walking ? 0.09 : 0.03),
      tz,
    );
    client.rotation.y = s.escort ? heading : 0.17;
    const [ax, az] = pad(target);
    arrow.position.set(
      ax,
      (target === 11 ? 2.6 : 1.1) + Math.sin(t * 4) * 0.14,
      az,
    );
    const n = opened(s);
    boards.forEach((a, i) => {
      a.visible = i === target;
      const b = s.sites[i],
        m = a.children[0];
      piles[i].visible = b.bank >= 1;
      piles[i].scale.y = 0.28 + 0.72 * Math.min(1, b.bank / 50);
      const col = b.level ? 0x15d887 : 0xffbb10;
      if (m.userData.col !== col) {
        m.setColorAt(1, new T.Color(col));
        m.instanceColor.needsUpdate = true;
        m.userData.col = col;
      }
    });
    ring.visible = target >= 0;
    if (ring.visible) {
      const [a, b] = pad(target);
      ring.position.set(a, 0.32, b);
      ring.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
    }
    tourists.forEach((a, i) => {
      a.visible = i < Math.min(10, n - 1);
      if (!a.visible) return;
      let f = t * (0.38 + i * 0.012) + i * 2,
        dx = i % 2 ? Math.sin(f) * 5.7 : i % 3 ? 1.1 : -1.2,
        dz = i % 2 ? 3.7 + 0.4 * Math.sin(i) : Math.cos(f) * 4.15 - 0.12;
      a.position.set(dx, 0.09 + Math.abs(Math.sin(f * 21)) * 0.08, dz);
      a.rotation.y =
        i % 2 ? Math.sign(Math.cos(f)) * 1.57 : Math.sin(f) < 0 ? 0 : Math.PI;
    });
    launches.forEach((a, i) => {
      let f = t * 0.093 + Math.PI * i;
      a.position.set(
        Math.cos(f) * 17,
        -0.19 + 0.08 * Math.sin(t * 4),
        Math.sin(f) * 14,
      );
      a.rotation.y = Math.atan2(-17 * Math.sin(f), 14 * Math.cos(f));
    });
    let night = Math.max(0, -Math.cos((t * Math.PI) / 100)) * 0.75;
    sky.intensity = 1.9 - 0.58 * night;
    sky.color.set(0xfffaff).lerp(new T.Color(0x809eff), night);
    sun.intensity = 2.02 - 1.38 * night;
    sun.color
      .set(0xfff2dc)
      .lerp(new T.Color(0xff9554), Math.sin(Math.PI * night));
    water.material.uniforms.time.value = t;
    water.material.uniforms.light.value = 1 - night * 0.51;
    cam.updateMatrixWorld();
    if (context) r.render(scene, cam);
    else
      r.draw({
        cam,
        x,
        z,
        t,
        land,
        buildings,
        boards,
        piles,
        tourists: [...tourists, client],
        launches,
        hero,
        arrow,
        ring,
        night,
      });
  }
  return {
    yaw,
    frame,
    project,
    ground,
    build,
    zoom() {
      zoom = zoom === 1 ? 1.85 : 1;
      resize();
      return zoom;
    },
  };
}
