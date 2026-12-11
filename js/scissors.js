/* ==========================================================================
   TESOURA DE OURO — a tesoura dourada (Three.js)
   Modelo procedural: duas peças forjadas (lâmina + haste + anel), parafuso,
   apoio de dedo e batente. Material metálico PBR iluminado por um estúdio
   virtual (softboxes) convertido em mapa de ambiente. Sem arquivos externos.

   API:  const s = createScissors(canvas, { onReady });
         s.setPose({ open, yaw, pitch, roll, x, y, scale, sweep })   // alvos
         s.start() / s.stop() / s.snapshot() / s.dispose()
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';

const GOLD = 0xE8BC62;

function brushedTexture(vertical) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = 96 + Math.random() * 90 | 0;
    g.strokeStyle = `rgba(${v},${v},${v},${0.10 + Math.random() * 0.22})`;
    g.lineWidth = 0.5 + Math.random() * 1.2;
    g.beginPath();
    if (vertical) { const x = Math.random() * 256; g.moveTo(x, 0); g.lineTo(x + (Math.random() - .5) * 3, 256); }
    else { const y = Math.random() * 256; g.moveTo(0, y); g.lineTo(256, y + (Math.random() - .5) * 3); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.5);
  return t;
}

/* estúdio: sala escura com painéis de luz. É isso que o ouro reflete. */
function softTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#bdbdbd'); r.addColorStop(1, '#000');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function studioEnvironment(renderer) {
  const s = new THREE.Scene(), soft = softTexture();
  const room = new THREE.Mesh(new THREE.BoxGeometry(60, 60, 60), new THREE.MeshBasicMaterial({ color: 0x0a0806, side: THREE.BackSide }));
  s.add(room);
  const panel = (w, h, color, k, pos, softEdge) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide, map: softEdge ? soft : null }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); return m;
  };
  panel(34, 34, 0xffe2b0, 1.5, [-4, 6, 24], true);    // grande difusor atrás da câmera: dá corpo às faces planas
  panel(12, 16, 0xfff1d6, 5.5, [-14, 10, 10], true);  // softbox principal, quente
  panel(2.2, 26, 0xffffff, 7, [13, 2, 9]);            // faixa estreita: o brilho que corre na lâmina
  panel(1.2, 26, 0xfff4e0, 5, [-7, -3, 15]);          // segundo filete
  panel(18, 6, 0xffd9a0, 3.2, [0, 16, -2], true);     // topo
  panel(16, 8, 0xb97a22, 1.8, [0, -15, 6], true);     // rebatedor dourado de baixo
  panel(6, 10, 0xffe6b8, 4.5, [-8, -2, -16], true);   // contraluz
  panel(8, 8, 0x4a3312, 2.0, [16, -8, 14], true);     // sombra quente
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.03);
  pm.dispose();
  s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return rt.texture;
}

/* As faces extrudadas são planas. Inclinar as normais das faces conforme a
   distância ao eixo da peça dá a elas a curvatura de metal forjado e polido:
   o reflexo passa a variar ao longo da largura, como numa tesoura de verdade. */
function crown(geo, tilt) {
  const pos = geo.attributes.position, nor = geo.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const nz = nor.getZ(i); if (Math.abs(nz) < 0.9) continue;
    const t = tilt(pos.getX(i), pos.getY(i));
    v.set(t[0], t[1], Math.sign(nz)).normalize(); nor.setXYZ(i, v.x, v.y, v.z);
  }
  nor.needsUpdate = true; return geo;
}

/* uma metade da tesoura. m = +1 ou -1 (espelha no eixo x). */
function buildHalf(m, mats) {
  const g = new THREE.Group();
  const X = x => m * x;
  const ext = (shape, depth, bevel, size, seg) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: size, bevelSegments: seg || 4, curveSegments: 40 });

  /* lâmina: fio reto junto ao centro, dorso curvo do lado oposto */
  const blade = new THREE.Shape();
  blade.moveTo(X(0.020), 3.05);
  blade.lineTo(X(0.085), 0.32);
  blade.quadraticCurveTo(X(0.10), 0.02, X(0.25), -0.12);
  blade.quadraticCurveTo(X(0.33), -0.30, X(0.31), -0.52);
  blade.lineTo(X(0.03), -0.60);
  blade.quadraticCurveTo(X(-0.20), -0.42, X(-0.27), -0.10);
  blade.bezierCurveTo(X(-0.33), 0.55, X(-0.24), 1.55, X(-0.085), 2.55);
  blade.quadraticCurveTo(X(-0.045), 2.86, X(0.020), 3.05);
  /* dorso arredondado, face levemente côncava perto do fio (afiação) */
  const bladeGeo = crown(ext(blade, 0.045, 0.022, 0.026, 3), (x, y) => {
    const k = Math.max(0, 1 - y / 3.05), c = X(-0.095) * k, d = (x - c) * m;         // d > 0: lado do fio
    return [m * (d > 0 ? -d * 2.2 : d * 3.4), -0.05];
  });
  const bladeMesh = new THREE.Mesh(bladeGeo, mats.blade);
  g.add(bladeMesh);

  /* haste: afina até o anel */
  const sh = new THREE.Shape();
  sh.moveTo(X(0.03), -0.50);
  sh.bezierCurveTo(X(0.10), -1.00, X(0.30), -1.55, X(0.50), -2.12);
  sh.lineTo(X(0.70), -2.06);
  sh.bezierCurveTo(X(0.52), -1.50, X(0.36), -1.00, X(0.31), -0.46);
  sh.lineTo(X(0.03), -0.50);
  const ax = new THREE.Vector2(X(0.60) - X(0.17), -2.09 + 0.48).normalize();          // eixo da haste
  const shank = new THREE.Mesh(crown(ext(sh, 0.05, 0.05, 0.045, 5), (x, y) => {
    const px = x - X(0.17), py = y + 0.48, d = px * -ax.y + py * ax.x;                 // distância ao eixo
    return [-ax.y * d * 4.5, ax.x * d * 4.5];
  }), mats.handle);
  shank.position.z = -0.012; g.add(shank);

  /* anel oval com furo */
  const rot = m * -0.16, cx = X(0.80), cy = -2.80;
  const ring = new THREE.Shape(); ring.absellipse(cx, cy, 0.50, 0.74, 0, Math.PI * 2, false, rot);
  const hole = new THREE.Path(); hole.absellipse(cx, cy, 0.355, 0.585, 0, Math.PI * 2, true, rot);
  ring.holes.push(hole);
  const ringMesh = new THREE.Mesh(crown(ext(ring, 0.04, 0.06, 0.05, 6), (x, y) => {
    const dx = x - cx, dy = y - cy, c = Math.cos(-rot), sn = Math.sin(-rot);
    const u = (dx * c - dy * sn) / 0.4275, w = (dx * sn + dy * c) / 0.6625;            // elipse média = raio 1
    const r = Math.hypot(u, w) || 1, d = (r - 1) * 2.8;
    return [dx / Math.hypot(dx, dy) * d, dy / Math.hypot(dx, dy) * d];
  }), mats.handle);
  ringMesh.position.z = -0.012; g.add(ringMesh);

  if (m > 0) {
    /* apoio de dedo (só em uma das metades) */
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.98, -3.48, 0.02), new THREE.Vector3(1.10, -3.72, 0.02), new THREE.Vector3(1.30, -3.90, 0.02), new THREE.Vector3(1.52, -3.94, 0.02)
    ]);
    const rest = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.062, 14, false), mats.handle);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), mats.handle); cap.position.set(1.54, -3.94, 0.02);
    g.add(rest, cap);
  } else {
    /* batente de borracha entre as hastes */
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 20), mats.rubber);
    b.rotation.z = Math.PI / 2 - 0.3; b.position.set(-0.50, -2.02, 0.02); g.add(b);
  }
  return g;
}

function buildScissors(mats) {
  const root = new THREE.Group();
  const a = buildHalf(1, mats), b = buildHalf(-1, mats);
  a.position.z = 0.012; b.position.z = -0.085;
  root.add(a, b);
  /* parafuso do eixo */
  const pts = [[0, 0.075], [0.09, 0.07], [0.125, 0.045], [0.14, 0.0], [0.14, -0.02]].map(p => new THREE.Vector2(p[0], p[1]));
  const screw = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), mats.handle);
  screw.rotation.x = Math.PI / 2; screw.position.set(0.02, -0.14, 0.10);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.026, 0.03), mats.dark);
  slot.position.set(0.02, -0.14, 0.168); slot.rotation.z = 0.5;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 32), mats.handle);
  back.rotation.x = Math.PI / 2; back.position.set(0.02, -0.14, -0.14);
  root.add(screw, slot, back);
  root.userData = { a, b };
  /* gira em torno do eixo real (o parafuso) */
  const pivot = new THREE.Vector3(0.02, -0.14, 0);
  root.userData.setOpen = rad => {
    [[a, rad / 2], [b, -rad / 2]].forEach(([h, r]) => {
      h.rotation.z = r;
      h.position.x = pivot.x - (pivot.x * Math.cos(r) - pivot.y * Math.sin(r));
      h.position.y = pivot.y - (pivot.x * Math.sin(r) + pivot.y * Math.cos(r));
    });
  };
  return root;
}

export function createScissors(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure || 0.86;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.set(0, 0, 19);

  const brushedV = brushedTexture(true), brushedH = brushedTexture(false);
  const mats = {
    blade: new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: 0.34, roughnessMap: brushedV, bumpMap: brushedV, bumpScale: 0.4, envMapIntensity: 1.15 }),
    handle: new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: 0.2, roughnessMap: brushedH, envMapIntensity: 1.2 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0b0b0b, metalness: 0, roughness: 0.6 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2a1c08, metalness: 1, roughness: 0.5 })
  };
  const scissors = buildScissors(mats);
  const rig = new THREE.Group(); rig.add(scissors); scene.add(rig);
  /* centraliza o conjunto no eixo de giro visual */
  scissors.position.set(-0.02, 0.45, 0);

  const key = new THREE.DirectionalLight(0xfff0d8, 1.4); key.position.set(-4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc56b, 0.9); rim.position.set(6, -2, -6); scene.add(rim);

  const cur = { open: 0, yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, scale: 1, sweep: 0 };
  const tgt = Object.assign({}, cur);
  let raf = 0, running = false, t0 = performance.now(), dirty = true, idle = opts.idle !== false, ease = opts.ease || 0.085;

  function size() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr || 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
  }
  function apply(time) {
    const f = idle ? 1 : 0, s = time * 0.001;
    scissors.userData.setOpen(cur.open);
    rig.rotation.set(cur.pitch + Math.sin(s * 0.55) * 0.035 * f, cur.yaw + Math.sin(s * 0.38) * 0.10 * f, cur.roll + Math.sin(s * 0.3) * 0.012 * f);
    rig.position.set(cur.x, cur.y + Math.sin(s * 0.6) * 0.06 * f, 0);
    rig.scale.setScalar(cur.scale);
    if (scene.environmentRotation) scene.environmentRotation.y = cur.sweep + s * 0.05 * f;
  }
  function frame(time) {
    raf = running ? requestAnimationFrame(frame) : 0;
    let moving = false;
    for (const k in cur) { const d = tgt[k] - cur[k]; if (Math.abs(d) > 0.0004) { cur[k] += d * ease; moving = true; } else cur[k] = tgt[k]; }
    if (!moving && !idle && !dirty) return;
    apply(time - t0); renderer.render(scene, camera); dirty = false;
  }
  size();
  const ro = 'ResizeObserver' in window ? new ResizeObserver(size) : null;
  if (ro) ro.observe(canvas); else window.addEventListener('resize', size);

  const api = {
    setPose(p, immediate) { Object.assign(tgt, p); if (immediate) Object.assign(cur, tgt); dirty = true; if (!running) api.renderOnce(); },
    setIdle(v) { idle = v; },
    renderOnce(time) { apply(time || 0); renderer.render(scene, camera); dirty = false; },
    start() { if (running) return; running = true; raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    snapshot() { api.renderOnce(0); return canvas.toDataURL('image/png'); },
    dispose() { api.stop(); if (ro) ro.disconnect(); renderer.dispose(); },
    renderer, scene, camera, rig
  };
  if (opts.onReady) opts.onReady(api);
  return api;
}
