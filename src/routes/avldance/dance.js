// La escena de Three.js: el Joker, el público y los tres bailarines que hacen la rotación.
import { BAR, BEAT, STEP } from './music.js';
import { tr } from './i18n.js';

/* ---------- casos AVL: alturas (niveles) de [10, 20, 30] ---------- */
var BAL = [0, 2, 0];
var CASES = [
  { name: tr('Caso RR · inserción 10, 20, 30'), h: [2, 1, 0], bf: [2, 1, 0], pt: [[0,1],[1,2]], edges: [1, 1, 0],
    bad: tr('Desbalanceado: FB(10) = +2'), fix: tr('Rotación simple a la izquierda → 20 sube') },
  { name: tr('Rotación a la derecha · 10 ← 20 ← 30'), h: [0, 1, 2], bf: [0, -1, -2], pt: [[2,1],[1,0]], edges: [1, 1, 0],
    bad: tr('Desbalanceado: 10 ← 20 ← 30'), fix: tr('Balanceado: 10 ← 20 → 30') },
  { name: tr('Caso LR · inserción 30, 10, 20'), h: [1, 0, 2], bf: [1, 0, -2], pt: [[2,0],[0,1]], edges: [1, 0, 1],
    bad: tr('Desbalanceado en zigzag: FB(30) = −2'), fix: tr('Rotación doble izquierda-derecha → 20 sube') },
  { name: tr('Caso RL · inserción 10, 30, 20'), h: [2, 0, 1], bf: [2, 0, -1], pt: [[0,2],[2,1]], edges: [0, 1, 1],
    bad: tr('Desbalanceado en zigzag: FB(10) = +2'), fix: tr('Rotación doble derecha-izquierda → 20 sube') }
];
var BAL_PT = [[1, 0], [1, 2]]; var BAL_EDGES = [1, 1, 0];           // pares: [10-20, 20-30, 10-30]
var PAIRS = [[0, 1], [1, 2], [0, 2]];
var SC = 1.22, XS = [-1.75, 0, 1.75], LV = 0.9, KEYS = [10, 20, 30];
var COLORS = [0x19e6ff, 0xff3fd0, 0xffe23f];

/**
 * Baila en `canvas` al compás de time() (segundos). Necesita window.THREE; lanza si no hay WebGL.
 * oncaption({ name, text, ok }): el rótulo cambia. Devuelve cómo pararlo todo.
 */
export function dance(canvas, { time, oncaption }) {
  /* ---------- escena ---------- */
  var THREE = window.THREE, raf = 0;
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070204);
  scene.fog = new THREE.FogExp2(0x070204, 0.03);
  var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  var camR = 8.2;
  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    camR = Math.max(8.2, 6.6 / camera.aspect);
  }
  window.addEventListener('resize', resize); resize();

  scene.add(new THREE.AmbientLight(0x553344, 0.8));
  var hemi = new THREE.HemisphereLight(0xff8866, 0x110008, 0.35); scene.add(hemi);
  var front = new THREE.DirectionalLight(0xffffff, 0.45); front.position.set(2, 6, 8); scene.add(front);

  /* ---------- el Joker: sótano de piedra en la calle Mon ---------- */
  var RW = 7, RD = -6, RH = 4.8;                                   // medio ancho, pared del fondo, techo
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function stoneTex(rx, ry) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#120c0a'; g.fillRect(0, 0, 512, 256);
    for (var y = 0; y < 256;) {
      var h = 22 + rnd() * 18;
      for (var x = -rnd() * 40; x < 512;) {
        var w = 40 + rnd() * 60;
        g.fillStyle = 'hsl(' + (18 + rnd() * 16) + ',' + (14 + rnd() * 14) + '%,' + (16 + rnd() * 16) + '%)';
        g.fillRect(x + 2, y + 2, w - 4, h - 4);
        x += w;
      }
      y += h;
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
  }
  function stoneWall(w, rx) {
    return new THREE.Mesh(new THREE.PlaneGeometry(w, RH),
      new THREE.MeshStandardMaterial({ map: stoneTex(rx, 2), roughness: 0.95 }));
  }
  var back = stoneWall(2 * RW, 3); back.position.set(0, RH / 2, RD); scene.add(back);
  var lw = stoneWall(10, 2); lw.rotation.y = Math.PI / 2; lw.position.set(-RW, RH / 2, -1); scene.add(lw);
  var rw = stoneWall(10, 2); rw.rotation.y = -Math.PI / 2; rw.position.set(RW, RH / 2, -1); scene.add(rw);
  var ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, 10),
    new THREE.MeshStandardMaterial({ color: 0x0b0709, roughness: 0.9 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, RH, -1); scene.add(ceil);

  /* tubos de ventilación plateados por el techo */
  var metal = new THREE.MeshStandardMaterial({ color: 0xb8b8c4, metalness: 0.8, roughness: 0.35 });
  function duct(len, r, pos, alongX) {
    var d = new THREE.Group(); d.position.copy(pos); scene.add(d);
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), metal);
    tube.rotation[alongX ? 'z' : 'x'] = Math.PI / 2; d.add(tube);
    for (var x = -len / 2 + 0.5; x < len / 2; x += 1) {
      var rib = new THREE.Mesh(new THREE.TorusGeometry(r + 0.01, 0.025, 6, 20), metal);
      if (alongX) { rib.rotation.y = Math.PI / 2; rib.position.x = x; } else rib.position.z = x;
      d.add(rib);
    }
  }
  duct(2 * RW, 0.32, new THREE.Vector3(0, RH - 0.45, -3.4), true);
  duct(9, 0.24, new THREE.Vector3(-4.6, RH - 0.35, -1.2), false);

  /* suelo de baldosas */
  var NT = 10, TS = 1.25;
  var floorBase = new THREE.Mesh(new THREE.PlaneGeometry(60, 60),
    new THREE.MeshBasicMaterial({ color: 0x030208 }));
  floorBase.rotation.x = -Math.PI / 2; floorBase.position.y = -0.02; scene.add(floorBase);
  var tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(TS * 0.94, 0.04, TS * 0.94),
    new THREE.MeshBasicMaterial({ color: 0xffffff }), NT * NT);
  var dummy = new THREE.Object3D(), tileSeed = [], tmpC = new THREE.Color();
  for (var i = 0; i < NT * NT; i++) {
    var ix = i % NT, iz = Math.floor(i / NT);
    dummy.position.set((ix - NT / 2 + 0.5) * TS, 0, (iz - NT / 2 + 0.5) * TS);
    dummy.updateMatrix(); tiles.setMatrixAt(i, dummy.matrix);
    tiles.setColorAt(i, tmpC.setRGB(0.05, 0.02, 0.08));
    tileSeed.push(Math.random());
  }
  scene.add(tiles);

  /* neones en la pared de piedra */
  function neonCanvas(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; draw(g);
    return new THREE.CanvasTexture(c);
  }
  function tube(g, path, col, w) {          // halo de color + núcleo casi blanco, como un tubo de neón
    g.save(); g.shadowColor = col; g.shadowBlur = 40; g.strokeStyle = col; g.lineWidth = w; path(); g.stroke();
    g.shadowBlur = 10; g.strokeStyle = '#fff1f3'; g.lineWidth = w * 0.35; path(); g.stroke(); g.restore();
  }
  function neonText(g, txt, x, y, font, col, w) {
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    tube(g, function () { g.beginPath(); g.strokeText(txt, x, y); }, col, w);
  }
  var jokerTex = neonCanvas(1024, 512, function (g) {
    function q(t, cy) { var s = 1 - t; return [150 * s * s + 1024 * t * s + 874 * t * t, 150 * s * s + 2 * t * s * cy + 150 * t * t]; }
    tube(g, function () {                                          // la sonrisa
      g.beginPath(); g.moveTo(150, 150); g.quadraticCurveTo(512, 480, 874, 150); g.quadraticCurveTo(512, 320, 150, 150);
    }, '#ff2a3c', 16);
    tube(g, function () {                                          // los dientes
      g.beginPath();
      for (var t = 0.2; t < 0.81; t += 0.075) { var a = q(t, 320), b = q(t, 480); g.moveTo(a[0], a[1] + 6); g.lineTo(b[0], b[1] - 8); }
    }, '#ffffff', 7);
    neonText(g, 'JOKER', 512, 190, '900 170px Impact, "Arial Black", sans-serif', '#ff2a3c', 9);
    neonText(g, 'DELUXE', 512, 430, '700 72px system-ui, sans-serif', '#ffffff', 5);
  });
  var hashTex = neonCanvas(1024, 256, function (g) {
    neonText(g, '#sinreglas', 512, 128, 'italic 800 130px system-ui, sans-serif', '#19f0ff', 7);
  });
  function neonPlane(tex, w, h, x, y) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(x, y, RD + 0.04); scene.add(m); return m;
  }
  var jokerSign = neonPlane(jokerTex, 3.0, 1.5, -5.1, 3.85);
  var hashSign = neonPlane(hashTex, 2.6, 0.65, 5.0, 4.0);
  var neonRed = new THREE.PointLight(0xff2030, 1.2, 7); neonRed.position.set(-5.1, 3.8, RD + 0.8); scene.add(neonRed);
  var neonCyan = new THREE.PointLight(0x19f0ff, 0.6, 5); neonCyan.position.set(5.0, 4.0, RD + 0.8); scene.add(neonCyan);

  /* un folio pegado en la piedra y una frase rayada en la pared del fondo */
  var flyer = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.88), new THREE.MeshStandardMaterial({ roughness: 0.9,
    map: neonCanvas(310, 440, function (g) {
      g.fillStyle = '#0b0f0c'; g.fillRect(0, 0, 310, 440);
      g.fillStyle = '#5dff8a'; g.font = '700 22px ui-monospace, Consolas, monospace';
      g.fillText('$ ./infofiesta', 22, 60);
      g.font = '400 17px ui-monospace, Consolas, monospace'; g.fillStyle = '#a8ffc0';
      ['> sala: joker, c/ mon', '> entrada: O(1)', '> barra libre: false', '> fin: undefined', '', '  hoy no se compila'].forEach(function (l, k) {
        g.fillText(l, 22, 110 + k * 32);
      });
      g.fillStyle = '#5dff8a'; g.fillRect(22, 330, 12, 22);
    }) }));
  flyer.rotation.y = Math.PI / 2; flyer.rotation.z = 0.04; flyer.position.set(-RW + 0.02, 2.05, 1.9); scene.add(flyer);
  var scrawl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ transparent: true,
    opacity: 0.4, depthWrite: false, map: neonCanvas(880, 220, function (g) {
      g.fillStyle = '#f4ece4'; g.font = 'italic 600 54px "Comic Sans MS", "Segoe Print", cursive';
      g.save(); g.translate(30, 120); g.rotate(-0.04); g.fillText('while (fiesta) baila();', 0, 0); g.restore();
      g.font = '500 30px "Segoe Print", cursive'; g.fillText('— info', 620, 185);
    }) }));
  scrawl.rotation.y = -Math.PI / 2; scrawl.position.set(RW - 0.03, 3.0, -2.4); scene.add(scrawl);

  /* barra a la derecha: mostrador con tira LED y botellas retroiluminadas */
  var bar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 5.5),
    new THREE.MeshStandardMaterial({ color: 0x140a0c, roughness: 0.6 }));
  bar.position.set(6.0, 0.575, -2); scene.add(bar);
  var strip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 5.5), new THREE.MeshBasicMaterial({ color: 0xff2440 }));
  strip.position.set(5.54, 1.1, -2); scene.add(strip);
  var shelfGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.3), new THREE.MeshBasicMaterial({ color: 0x3a1608 }));
  shelfGlow.rotation.y = -Math.PI / 2; shelfGlow.position.set(RW - 0.03, 2.05, -2); scene.add(shelfGlow);
  var bottleGeo = new THREE.CylinderGeometry(0.05, 0.055, 0.3, 8); bottleGeo.translate(0, 0.15, 0);
  var bottleCols = [0xffa040, 0x6aff7a, 0xe8f0ff, 0xff5a3a, 0xc08030];
  [1.5, 1.95, 2.4].forEach(function (y) {
    var shelf = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.03, 5.4), metal); shelf.position.set(RW - 0.15, y, -2); scene.add(shelf);
    for (var z = -4.55; z < 0.6; z += 0.17 + rnd() * 0.08) {
      var b = new THREE.Mesh(bottleGeo, new THREE.MeshBasicMaterial({ color: bottleCols[Math.floor(rnd() * bottleCols.length)],
        transparent: true, opacity: 0.55 + rnd() * 0.3 }));
      b.position.set(RW - 0.15, y + 0.015, z); scene.add(b);
    }
  });
  var barLight = new THREE.PointLight(0xff8a3a, 0.9, 6); barLight.position.set(5.6, 2.3, -2); scene.add(barLight);

  /* altavoces colgados en las paredes laterales, mirando a la pista */
  var speakers = [];
  [-1, 1].forEach(function (sd) {
    var box = new THREE.Mesh(new THREE.BoxGeometry(1, 1.5, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x15101a, roughness: 0.8 }));
    box.position.set(sd * (RW - 0.45), RH - 1.15, -3.9); box.rotation.y = -sd * Math.PI / 2; scene.add(box);
    [-0.35, 0.3].forEach(function (y, k) {
      var cone = new THREE.Mesh(new THREE.CircleGeometry(k ? 0.22 : 0.32, 20), new THREE.MeshBasicMaterial({ color: 0x2c2230 }));
      cone.position.set(0, y, 0.41); box.add(cone); speakers.push(cone);
    });
  });

  /* luz que late con el bombo y guirnaldas de LEDs en el techo */
  var pulse = new THREE.PointLight(0xffe8f0, 1, 14); pulse.position.set(0, RH - 0.3, 0); scene.add(pulse);
  var fairyPos = [], fairyCol = [], fc = new THREE.Color();
  var BITS = 'INFOFIESTA'.split('').map(function (ch) {          // la guirnalda del medio, en ASCII
    return ('0000000' + ch.charCodeAt(0).toString(2)).slice(-8);
  }).join('');
  [-4.8, -2.2, 0.6].forEach(function (z, row) {
    var n = row === 1 ? BITS.length - 1 : 60;
    for (var k = 0; k <= n; k++) {
      var f = k / n, x = -RW + 0.3 + f * (2 * RW - 0.6);
      fairyPos.push(x, RH - 0.15 - 0.5 * Math.sin(Math.PI * f) - 0.05 * Math.sin(f * 40), z + 0.15 * Math.sin(f * 9));
      if (row === 1) fc.setRGB.apply(fc, BITS[k] === '1' ? [0.35, 1, 0.55] : [0.04, 0.09, 0.06]);
      else fc.setHSL(rnd(), 0.9, 0.6);
      fairyCol.push(fc.r, fc.g, fc.b);
    }
  });
  var fairyGeo = new THREE.BufferGeometry();
  fairyGeo.setAttribute('position', new THREE.Float32BufferAttribute(fairyPos, 3));
  fairyGeo.setAttribute('color', new THREE.Float32BufferAttribute(fairyCol, 3));
  var fairy = new THREE.Points(fairyGeo, new THREE.PointsMaterial({ size: 0.1, vertexColors: true,
    transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(fairy);

  /* cabezas móviles en el techo, con sus haces */
  var spots = [], heads = [], beams = [];
  [0x18ffd0, 0xff2440, 0x39ff6a, 0xe8f4ff].forEach(function (col, k) {
    var x = (k - 1.5) * 3.4;
    var sl = new THREE.SpotLight(col, 2.2, 14, 0.4, 0.6, 1);
    sl.position.set(x, RH - 0.5, -0.8); scene.add(sl); scene.add(sl.target); spots.push(sl);
    var head = new THREE.Group(); head.position.set(x, RH - 0.35, -0.8); scene.add(head); heads.push(head);
    head.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: 0x18141c })));
    var cg = new THREE.ConeGeometry(0.9, 5.2, 20, 1, true); cg.translate(0, -2.75, 0);
    var beam = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.07,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    head.add(beam); beams.push(beam);
  });

  /* láseres desde las esquinas del fondo: rojos con el árbol torcido, verdes al balancear */
  var NL = 16, laserPos = new Float32Array(NL * 6);
  var laserGeo = new THREE.BufferGeometry(); laserGeo.setAttribute('position', new THREE.BufferAttribute(laserPos, 3));
  var lasers = new THREE.LineSegments(laserGeo, new THREE.LineBasicMaterial({ color: 0xff2440, transparent: true,
    opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(lasers);

  /* el público, apretado alrededor de los tres */
  var crowd = [], crowdGeo = {
    body: new THREE.CylinderGeometry(0.22, 0.16, 1.5, 10).translate(0, 0.75, 0),
    head: new THREE.SphereGeometry(0.16, 12, 10),
    arm: new THREE.CylinderGeometry(0.06, 0.05, 0.72, 6).translate(0, -0.36, 0),
    phone: new THREE.PlaneGeometry(0.09, 0.16)
  };
  var crowdMats = [0x0c0609, 0x070a0e, 0x0b080c, 0x100b09].map(function (c) {
    return new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
  });
  var crowdSkin = new THREE.MeshStandardMaterial({ color: 0x1c1210, roughness: 0.7 });
  var phoneMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: neonCanvas(32, 56, function (g) {
    g.fillStyle = '#05140a'; g.fillRect(0, 0, 32, 56); g.fillStyle = '#5dff8a';     // pantallas con código
    for (var y = 5; y < 52; y += 6) g.fillRect(3 + (y % 4) * 2, y, 8 + (y * 7) % 18, 2);
  }) });
  for (var tries = 0; crowd.length < 28 && tries < 3000; tries++) {
    var cx = -6.2 + rnd() * 12.4, cz = -5.4 + rnd() * 6.4;
    if (Math.abs(cx) < 3.4 && cz > -3.3) continue;                // la pista de los tres bailarines
    if (cx > 5.0 && cz < 1.0) continue;                          // la barra
    if (crowd.some(function (p) { return (p.x - cx) * (p.x - cx) + (p.z - cz) * (p.z - cz) < 0.64; })) continue;
    var pg = new THREE.Group(), sc = 1.15 + rnd() * 0.15;
    pg.position.set(cx, 0, cz); pg.scale.setScalar(sc); scene.add(pg);
    pg.add(new THREE.Mesh(crowdGeo.body, crowdMats[Math.floor(rnd() * 4)]));
    var hd = new THREE.Mesh(crowdGeo.head, crowdSkin); hd.position.y = 1.7; pg.add(hd);
    var up = rnd() < 0.35, phone = up && rnd() < 0.5, arms = [-1, 1].map(function (sd) {
      var a = new THREE.Group(); a.position.set(sd * 0.25, 1.4, 0); pg.add(a);
      a.add(new THREE.Mesh(crowdGeo.arm, crowdMats[0]));
      if (phone && sd > 0) { var ph = new THREE.Mesh(crowdGeo.phone, phoneMat); ph.position.y = -0.76; a.add(ph); }
      return a;
    });
    crowd.push({ g: pg, x: cx, z: cz, arms: arms, up: up, ph: rnd(), ry: Math.atan2(-cx, -cz) });
  }

  /* ---------- etiquetas ---------- */
  var labelCache = {};
  function labelTex(key, bf, mode) {
    var id = key + '|' + bf + '|' + mode;
    if (labelCache[id]) return labelCache[id];
    var c = document.createElement('canvas'); c.width = 256; c.height = 160;
    var g = c.getContext('2d');
    var col = mode === 'ok' ? '#6dffb0' : (Math.abs(bf) === 2 ? '#ff5a7a' : '#ffffff');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = col; g.shadowBlur = 16; g.fillStyle = col;
    g.font = '800 92px system-ui, sans-serif'; g.fillText(String(key), 128, 58);
    g.shadowBlur = 6; g.font = '700 34px system-ui, sans-serif';
    g.fillText(tr('FB ') + (bf > 0 ? '+' : bf < 0 ? '−' : '') + Math.abs(bf), 128, 130);
    var t = new THREE.CanvasTexture(c); labelCache[id] = t; return t;
  }

  /* ---------- bailarines ---------- */
  var L = 0.45, HIP = 2 * L;
  function limb(len, r, mat) {
    var g = new THREE.CylinderGeometry(r, r * 0.85, len, 10); g.translate(0, -len / 2, 0);
    return new THREE.Mesh(g, mat);
  }
  function makeDancer(idx) {
    var col = new THREE.Color(COLORS[idx]);
    var mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.5 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x1b1626, emissive: col, emissiveIntensity: 0.08, roughness: 0.6 });
    var skin = new THREE.MeshStandardMaterial({ color: 0xf2e6ff, emissive: col, emissiveIntensity: 0.2, roughness: 0.6 });
    var d = { idx: idx };

    d.root = new THREE.Group(); d.root.position.x = XS[idx]; d.root.scale.setScalar(SC); scene.add(d.root);
    d.body = new THREE.Group(); d.root.add(d.body);
    d.upper = new THREE.Group(); d.body.add(d.upper);

    var pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.26), dark); pelvis.position.y = 0.02; d.upper.add(pelvis);
    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.27), mat); torso.position.y = 0.37; d.upper.add(torso);
    d.head = new THREE.Group(); d.head.position.y = 0.68; d.upper.add(d.head);
    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), skin); skull.position.y = 0.17; d.head.add(skull);
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    cap.position.y = 0.19; d.head.add(cap);
    var visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.16), mat); visor.position.set(0, 0.2, 0.2); d.head.add(visor);

    d.arms = [-1, 1].map(function (side) {
      var sh = new THREE.Group(); sh.position.set(side * 0.33, 0.57, 0); d.upper.add(sh);
      sh.add(limb(0.3, 0.07, mat));
      var el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
      el.add(limb(0.28, 0.06, skin));
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skin); hand.position.y = -0.31; el.add(hand);
      return { sh: sh, el: el, side: side, hand: hand };
    });
    d.legs = [-1, 1].map(function (side) {
      var th = new THREE.Group(); th.position.set(side * 0.15, 0, 0); th.rotation.order = 'ZXY'; d.body.add(th);
      th.add(limb(L, 0.095, dark));
      var kn = new THREE.Group(); kn.position.y = -L; th.add(kn);
      kn.add(limb(L, 0.08, dark));
      var foot = new THREE.Group(); foot.position.y = -L; kn.add(foot);
      var shoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.3), mat); shoe.position.set(0, 0.045, 0.07); foot.add(shoe);
      return { th: th, kn: kn, foot: foot, side: side };
    });

    d.label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(KEYS[idx], 0, 'ok'), transparent: true, depthWrite: false }));
    d.label.scale.set(1.3, 0.81, 1); d.label.position.y = 2.55; d.root.add(d.label);
    d.labelId = '';
    d.chest = new THREE.Vector3();
    return d;
  }
  var dancers = [0, 1, 2].map(makeDancer);

  /* ---------- animación ---------- */
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function hash(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }

  var balanced = null;
  var POINT = Math.atan2(XS[2] - 0.6, BAL[1] * LV + 1.45 - 0.9);   // ángulo de los brazos del 20 hacia sus hijos
  var TR = 0.5;                                                     // duración de la transición, en compases

  function frame() {
    raf = requestAnimationFrame(frame);
    var t = time();
    var bp = t / BEAT, barF = t / BAR, group = Math.floor(barF / 4);
    var c = 1, cs = CASES[c], local = barF - group * 4;
    var w, spin = 0;
    if (local < TR) w = 1 - smooth(local / TR);
    else if (local < 2) w = 0;
    else { w = smooth((local - 2) / TR); spin = w; }
    var u = 1 - w;
    var beatFrac = bp - Math.floor(bp), kickEnv = Math.exp(-6 * beatFrac);
    var bounce = 0.5 + 0.5 * Math.cos(2 * Math.PI * bp);
    var stepF = t / STEP, st = Math.floor(stepF) % 16;
    var snEnv = (st === 3 || st === 6 || st === 11 || st === 14) ? Math.exp(-5 * (stepF - Math.floor(stepF))) : 0;
    var hop = Math.sin(Math.PI * clamp01(spin)) * (local >= 2 && local < 2 + TR ? 0.55 : 0);

    /* rótulo */
    if (balanced !== w > 0.5) {
      balanced = w > 0.5;
      oncaption({ name: cs.name, text: balanced ? cs.fix : cs.bad, ok: balanced });
    }

    /* postura: el nivel en el árbol se baila con la altura del cuerpo */
    var hipHs = [], lvs = [], ks = [], leans = [], pa = [[0, 0], [0, 0], [0, 0]], pth = [[0, 0], [0, 0], [0, 0]];
    for (var q = 0; q < 3; q++) {
      var lv = lerp(cs.h[q], BAL[q], w); lvs[q] = lv;
      var base = lv >= 1 ? lerp(0.2, 0.03, lv - 1) : lerp(0.5, 0.2, lv);
      hipHs[q] = HIP - base - 0.07 * bounce;
      ks[q] = clamp01(1 - lv / 2);                       // 0 = de pie, 0.5 = medio agachado, 1 = sentadilla
      leans[q] = 0.75 * ks[q];                           // al bajar, el tronco se inclina para equilibrar
    }
    /* brazos-flecha: cada padre apunta a su hijo */
    function addPt(p, wt) {
      if (wt <= 0) return;
      var from = p[0], to = p[1], si = XS[to] > XS[from] ? 1 : 0;
      var dx = Math.abs(XS[to] - XS[from]) / SC - 0.33;
      var dy = (hipHs[from] + 0.57 * Math.cos(leans[from])) - (hipHs[to] + 0.8 * Math.cos(leans[to]));
      pa[from][si] += wt; pth[from][si] += wt * Math.atan2(dx, dy);
    }
    cs.pt.forEach(function (p) { addPt(p, u); });
    BAL_PT.forEach(function (p) { addPt(p, w); });

    dancers.forEach(function (d, i) {
      var mid = i === 1, hipH = hipHs[i], k = ks[i];
      var top = clamp01(lvs[i] - 1);
      var sway = Math.sin(Math.PI * bp + i * 2.1);
      var pMax = Math.min(1, Math.max(pa[i][0], pa[i][1]));
      var lean = leans[i] + (1 - k) * (1 - pMax) * (0.2 + 0.09 * bounce) + 0.05 * bounce;
      var hz = -0.3 * k;                                 // la cadera va hacia atrás, como en una sentadilla real

      d.root.position.y = (mid ? hop : hop * 0.25) + 0.1 * top * (1 - bounce);
      d.root.rotation.y = spin * Math.PI * 2 * (mid ? 1 : (i === 0 ? -1 : 1))
        + (mid ? 0 : w * (i === 0 ? 0.6 : -0.6)) + u * (1 - pMax) * 0.22 * Math.sin(Math.PI * bp / 2 + i);
      d.root.rotation.z = u * 0.03 * Math.abs(cs.bf[i]) * Math.sin(t * 3.1 + i);
      d.body.position.set(0.07 * sway * (1 - 0.4 * k), hipH, hz);
      d.upper.rotation.set(lean, 0, 0.13 * sway * (1 - 0.6 * k));
      d.head.rotation.x = 0.14 * bounce - lean * 0.85;   // la cabeza sigue mirando al frente

      /* piernas: IK de dos huesos, pies apoyados y rodillas hacia fuera */
      var splay = 0.05 + 0.3 * k;
      var vy = hipH / Math.cos(splay), dd = Math.min(2 * L - 0.001, Math.sqrt(vy * vy + hz * hz));
      var a = Math.acos(dd / (2 * L)), phi = Math.atan2(-hz, vy);
      d.legs.forEach(function (lg) {
        lg.th.rotation.set(-(phi + a), 0, lg.side * splay);
        lg.kn.rotation.x = 2 * a;
        lg.foot.rotation.set(phi - a, 0, -lg.side * splay);
      });

      var style = (i + group) % 3;
      d.arms.forEach(function (ar) {
        var sd = ar.side, si = sd > 0 ? 1 : 0, sx, sz, ex;
        if (style === 0 || (style === 2 && sd < 0)) { sx = -0.7 + 0.5 * sway * sd; sz = sd * 0.15; ex = -1.3; }
        else if (style === 1) { sx = -2.6; sz = sd * (0.3 + 0.22 * sway); ex = -0.3 - 0.35 * bounce; }
        else { sx = -2.8 + 0.35 * bounce; sz = sd * 0.1; ex = -0.2; }
        /* brazo libre agachado: adelante, haciendo de contrapeso */
        var kk = smooth(k);
        sx = lerp(sx, -(0.55 + lean) - 0.15 * bounce + 0.2 * sway * sd, kk); sz = lerp(sz, sd * 0.2, kk);
        ex = lerp(ex, -0.55 - 0.3 * bounce, kk);
        var p = Math.min(1, pa[i][si]), th = p > 0 ? pth[i][si] / pa[i][si] : 0;
        th += 0.07 * bounce + 0.12 * snEnv;              // el brazo marca el dembow
        ar.sh.rotation.set(lerp(sx, -lean, p), 0, lerp(sz, sd * th, p));
        ar.el.rotation.x = lerp(ex, 0, p);
        var hs = 1 + p * (0.7 + 0.5 * kickEnv); ar.hand.scale.set(hs, hs, hs);
      });

      var bf = w > 0.5 ? 0 : cs.bf[i], mode = w > 0.5 ? 'ok' : 'bad', lid = bf + mode;
      if (lid !== d.labelId) { d.labelId = lid; d.label.material.map = labelTex(KEYS[i], bf, mode); }
      d.label.position.set(0, hipH + 0.9 * Math.cos(lean) + 0.72, hz + 0.9 * Math.sin(lean));
    });

    /* suelo */
    var beatI = Math.floor(bp);
    for (var n = 0; n < NT * NT; n++) {
      var chk = ((n % NT) + Math.floor(n / NT) + beatI) % 2;
      var hue = lerp(0.98, 0.47, w) + (hash(n, beatI) - 0.5) * 0.12;
      hue = hue - Math.floor(hue);
      var lum = chk ? 0.06 + 0.3 * kickEnv : 0.03 + 0.08 * snEnv * tileSeed[n];
      tiles.setColorAt(n, tmpC.setHSL(hue, 1, lum));
    }
    tiles.instanceColor.needsUpdate = true;

    /* neones (con algún parpadeo), altavoces, LEDs, cabezas móviles */
    var flick = hash(beatI, 7) < 0.1 && beatFrac < 0.12 ? 0.25 : 1;
    jokerSign.material.opacity = flick * (0.85 + 0.15 * kickEnv);
    neonRed.intensity = flick * (0.9 + 0.8 * kickEnv);
    hashSign.material.opacity = 0.8 + 0.2 * snEnv;
    speakers.forEach(function (s) { var k = 1 + 0.18 * kickEnv; s.scale.set(k, k, 1); });
    fairy.material.opacity = 0.55 + 0.45 * snEnv;
    pulse.intensity = 0.4 + 1.3 * kickEnv;
    spots.forEach(function (s, k) {
      var rz = Math.sin(t * 0.7 + k * 1.7) * 0.55, rx = Math.cos(t * 0.5 + k * 2.3) * 0.35;
      heads[k].rotation.set(rx, 0, rz);
      s.target.position.set(heads[k].position.x + Math.tan(rz) * RH, 0, heads[k].position.z - Math.tan(rx) * RH);
      s.intensity = 1.2 + 1.6 * kickEnv;
      beams[k].material.opacity = 0.05 + 0.08 * kickEnv;
    });

    /* láseres en abanico, golpeando con el bombo */
    lasers.material.color.setRGB(lerp(1, 0.2, w), lerp(0.15, 1, w), lerp(0.25, 0.45, w));
    lasers.material.opacity = 0.15 + 0.6 * kickEnv;
    for (var l = 0; l < NL; l++) {
      var side = l < NL / 2 ? -1 : 1, f = (l % (NL / 2)) / (NL / 2 - 1);
      laserPos.set([side * 6.2, RH - 0.5, RD + 0.4,
        lerp(-6, 6, f) + 2 * Math.sin(t * 1.3 + side), 0.3 + 1.6 * (0.5 + 0.5 * Math.sin(t * 2 + l * 0.7)),
        3 + 1.5 * Math.sin(t * 0.9 + l)], l * 6);
    }
    laserGeo.attributes.position.needsUpdate = true;

    /* el público bota con el dembow */
    crowd.forEach(function (c) {
      var b = Math.max(0, Math.sin(2 * Math.PI * (bp + c.ph)));
      c.g.position.y = 0.06 * b;
      c.g.rotation.y = c.ry + 0.2 * Math.sin(Math.PI * bp / 2 + c.ph * 6);
      c.arms.forEach(function (a, k) {
        var sd = k ? 1 : -1;
        a.rotation.z = c.up ? sd * (2.55 + 0.25 * kickEnv + 0.1 * Math.sin(Math.PI * bp + c.ph * 5))
                            : sd * (0.15 + 0.12 * b);
      });
    });

    /* cámara */
    var ang = 0.38 * Math.sin(t * 0.17), R = camR * (1 - 0.012 * kickEnv);
    camera.position.set(R * Math.sin(ang), 2.7 + 0.3 * Math.sin(t * 0.11), R * Math.cos(ang));
    camera.lookAt(0, 1.55, 0);
    renderer.render(scene, camera);
  }
  frame();

  return function () {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    renderer.dispose();
    renderer.forceContextLoss?.();
  };
}
