import React, { useEffect, useRef, useCallback, useState } from 'react';
import * as THREE from 'three';
import { retroAudio } from '../utils/retroAudio';

/* ─────────────────────────── material helpers ───────────────────── */
function mat(color, rough = 0.55, metal = 0.0, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
}

/* ─────────────────────────── idle screen canvas ─────────────────── */
function makeIdleTexture() {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 480;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 0, 640, 480);

  // scanlines
  for (let y = 0; y < 480; y += 3) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, y, 640, 1);
  }

  ctx.fillStyle = '#00ff88';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('ROJAN-BIOS v2.6  OK', 42, 54);

  ctx.fillStyle = '#6b7280';
  ctx.font = '13px monospace';
  ['CPU: Creative Design Engine @ 4.20GHz   OK',
   'RAM: 16384MB                            OK',
   'GPU: WebGL 2.0 + Three.js              OK',
   'Portfolio: 7 Works Loaded              OK',
  ].forEach((line, i) => ctx.fillText(line, 42, 86 + i * 22));

  ctx.fillStyle = '#00ff88';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('ROJAN ROY', 42, 220);
  ctx.fillStyle = '#9ca3af';
  ctx.font = '14px monospace';
  ctx.fillText('UI/UX Designer & Graphic Designer', 42, 248);
  ctx.fillText('Thrissur, Kerala  ·  2+ Yrs', 42, 272);

  ctx.fillStyle = '#374151'; ctx.fillRect(42, 310, 556, 1);

  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('> Click monitor to open RojanOS <', 42, 342);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ─────────────────────────── desk builder ───────────────────────── */
function buildDesk(scene) {
  /* Lighting */
  scene.add(new THREE.HemisphereLight('#fff5e4', '#374151', 0.85));

  const key = new THREE.DirectionalLight('#fff9f0', 1.55);
  key.position.set(2.8, 5.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 15;
  key.shadow.camera.left = -4; key.shadow.camera.right = 4;
  key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
  key.shadow.bias = -0.0004;
  scene.add(key);

  const fill = new THREE.DirectionalLight('#b4cfff', 0.4);
  fill.position.set(-4, 2, 2);
  scene.add(fill);

  const lamp = new THREE.PointLight('#ffd580', 1.4, 5.5, 1.8);
  lamp.position.set(-1.4, 1.85, 0.1); scene.add(lamp);

  const screenGlow = new THREE.PointLight('#9fd3ff', 0.65, 1.4, 2.2);
  screenGlow.position.set(0, 1.44, 0.4); scene.add(screenGlow);

  /* Floor + Wall */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), mat('#cdd0d6', 0.92));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.5), mat('#e6e8ec', 0.88));
  wall.position.set(0, 2.75, -1.65); wall.receiveShadow = true; scene.add(wall);

  /* Desk */
  const deskMat = mat('#c8aa7a', 0.5, 0.03);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.072, 1.65), deskMat);
  deskTop.position.set(0, 0.786, 0); deskTop.castShadow = true; deskTop.receiveShadow = true;
  scene.add(deskTop);

  const edgeMat = mat('#a07444', 0.58, 0.04);
  const frontEdge = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.048, 0.022), edgeMat);
  frontEdge.position.set(0, 0.762, 0.836); scene.add(frontEdge);

  const legMat = mat('#282c33', 0.38, 0.65);
  [[-1.65, -0.72], [1.65, -0.72], [-1.65, 0.72], [1.65, 0.72]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.047, 0.78, 16), legMat);
    leg.position.set(lx, 0.39, lz); leg.castShadow = true; scene.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.024, 16), mat('#111', 0.9));
    foot.position.set(lx, 0.012, lz); scene.add(foot);
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.028, 0.028), legMat);
  bar.position.set(0, 0.42, -0.72); scene.add(bar);

  /* ── Monitor ──────────────────────────────────────────────────── */
  const monGroup = new THREE.Group();
  monGroup.position.set(0, 0.822, -0.3);

  // stand
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.038, 32), mat('#d8d4cc', 0.6, 0.08));
  standBase.position.y = 0.019; standBase.castShadow = true; monGroup.add(standBase);

  [[0.14, 0.13, 0.08, 0.055], [0.13, 0.12, 0.09, 0.14], [0.12, 0.11, 0.07, 0.21]].forEach(([rt, rb, h, py]) => {
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), mat('#c8c4bc', 0.65, 0.07));
    neck.position.y = py; neck.castShadow = true; monGroup.add(neck);
  });

  // body
  const crtBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.86, 0.6), mat('#dad7cf', 0.58, 0.03));
  crtBody.position.set(0, 0.73, -0.08); crtBody.castShadow = true; crtBody.receiveShadow = true;
  monGroup.add(crtBody);

  // back hump
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mat('#c8c5be', 0.6, 0.03));
  hump.position.set(0, 0.7, -0.4); hump.rotation.x = -0.3; hump.castShadow = true; monGroup.add(hump);

  // bezel
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.76, 0.065), mat('#1a1d22', 0.75, 0.1));
  bezel.position.set(0, 0.73, 0.19); monGroup.add(bezel);

  // ── SCREEN MESH (the key element we track) ──
  const SCREEN_W = 0.80;
  const SCREEN_H = 0.60;
  const idleTex = makeIdleTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: idleTex,
    emissiveMap: idleTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.02,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMat);
  screenMesh.position.set(0, 0.73, 0.225);
  screenMesh.name = 'CRT_SCREEN';
  monGroup.add(screenMesh);

  // power LED
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.013, 10, 10),
    mat('#22c55e', 0.1, 0.1, { emissive: new THREE.Color('#22c55e'), emissiveIntensity: 2.5 })
  );
  led.position.set(0.38, 0.345, 0.228); monGroup.add(led);

  // HDD LED
  const hled = new THREE.Mesh(
    new THREE.SphereGeometry(0.009, 8, 8),
    mat('#f97316', 0.1, 0, { emissive: new THREE.Color('#f97316'), emissiveIntensity: 1.8 })
  );
  hled.position.set(0.38, 0.325, 0.228); monGroup.add(hled);

  // brand label
  const brandMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.022, 0.006), mat('#c0bcb4', 0.5, 0.2));
  brandMesh.position.set(0, 0.355, 0.228); monGroup.add(brandMesh);

  // vent slots
  [-0.14, -0.07, 0, 0.07, 0.14].forEach(x => {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.09, 0.006), mat('#2a2d33', 0.8));
    v.position.set(x + 0.42, 0.665, 0.212); monGroup.add(v);
  });

  scene.add(monGroup);

  /* ── Keyboard ── */
  const kbGroup = new THREE.Group();
  kbGroup.position.set(0, 0.823, 0.38);

  const kbBase = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.026, 0.3), mat('#e2ddd5', 0.55, 0.04));
  kbBase.rotation.x = 0.07; kbBase.castShadow = true; kbGroup.add(kbBase);

  [[0, 0.004, -0.08], [0, 0.004, -0.01], [0, 0.004, 0.06]].forEach(([kx, ky, kz], i) => {
    const keyRow = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.014, 0.065), mat(['#f5f0e8','#ede8e0','#e8e3db'][i], 0.5));
    keyRow.position.set(kx, ky, kz); keyRow.rotation.x = 0.07; kbGroup.add(keyRow);
  });
  const spacebar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.014, 0.05), mat('#fff', 0.45));
  spacebar.position.set(0, 0.004, 0.115); spacebar.rotation.x = 0.07; kbGroup.add(spacebar);

  scene.add(kbGroup);

  /* ── Mouse + Pad ── */
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.005, 0.38), mat('#1a1f2b', 0.9));
  pad.position.set(0.65, 0.823, 0.3); pad.receiveShadow = true; scene.add(pad);
  const mouseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.03, 0.12), mat('#e2ddd5', 0.5, 0.05));
  mouseMesh.position.set(0.65, 0.84, 0.28); mouseMesh.castShadow = true; scene.add(mouseMesh);

  /* ── Tower PC ── */
  const tower = new THREE.Group();
  tower.position.set(1.24, 0.822, -0.26);
  const twBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.74, 0.58), mat('#d8d4cc', 0.58, 0.03));
  twBody.position.y = 0.37; twBody.castShadow = true; twBody.receiveShadow = true; tower.add(twBody);
  [0.54, 0.44, 0.35].forEach(py => {
    const bay = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.034, 0.012), mat('#c0bdb5', 0.6, 0.1));
    bay.position.set(0, py, 0.295); tower.add(bay);
  });
  const tLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), mat('#22c55e', 0.1, 0, { emissive: new THREE.Color('#22c55e'), emissiveIntensity: 2 }));
  tLed.position.set(-0.1, 0.19, 0.296); tower.add(tLed);
  scene.add(tower);

  /* ── Mug ── */
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.84, 0.822, 0.18);
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.12, 28), mat('#1e5631', 0.3, 0.1));
  mugBody.position.y = 0.06; mugBody.castShadow = true; mugGroup.add(mugBody);
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.006, 10, 28), mat('#1a4a2a', 0.35));
  mugRim.position.y = 0.117; mugGroup.add(mugRim);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 10, 20, Math.PI), mat('#1a4a2a', 0.35));
  handle.position.set(0.065, 0.062, 0); handle.rotation.y = -Math.PI / 2; mugGroup.add(handle);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.049, 24), mat('#2c1810', 0.15));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.113; mugGroup.add(coffee);
  scene.add(mugGroup);

  /* ── Sketchbook ── */
  const skGroup = new THREE.Group();
  skGroup.position.set(-1.0, 0.822, -0.08); skGroup.rotation.y = 0.22;
  const nbCover = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.38), mat('#111827', 0.65));
  nbCover.position.y = 0.009; nbCover.castShadow = true; skGroup.add(nbCover);
  const nbPages = new THREE.Mesh(new THREE.BoxGeometry(0.264, 0.012, 0.364), mat('#fafaf8', 0.7));
  nbPages.position.set(0.004, 0.021, 0); skGroup.add(nbPages);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.004, 8, 40), mat('#dc2626', 0.5));
  band.rotation.x = Math.PI / 2; band.position.y = 0.012; skGroup.add(band);
  ['#7c3aed','#0f766e','#d4af37','#dc2626'].forEach((hex, i) => {
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.007, 0.13), mat(hex, 0.4));
    card.position.set(0.2, 0.004 + i * 0.004, 0.08); card.rotation.y = -0.4 + i * 0.2; card.castShadow = true;
    skGroup.add(card);
  });
  scene.add(skGroup);

  /* ── Lamp ── */
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.48, 0.822, -0.44);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.028, 28), mat('#282c33', 0.4, 0.5));
  lBase.position.y = 0.014; lBase.castShadow = true; lampGroup.add(lBase);
  const lArm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.42, 12), mat('#282c33', 0.4, 0.5));
  lArm1.position.set(0, 0.22, 0); lArm1.rotation.z = -0.14; lArm1.castShadow = true; lampGroup.add(lArm1);
  const lJoint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), mat('#3a3d43', 0.35, 0.6));
  lJoint.position.set(0.06, 0.43, 0); lampGroup.add(lJoint);
  const lArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 12), mat('#282c33', 0.4, 0.5));
  lArm2.position.set(0.1, 0.59, 0.04); lArm2.rotation.z = -0.52; lArm2.castShadow = true; lampGroup.add(lArm2);
  const lShade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 24, 1, true), mat('#1a1f2b', 0.4, 0.4));
  lShade.position.set(0.2, 0.74, 0.09); lShade.rotation.z = -0.9; lampGroup.add(lShade);
  scene.add(lampGroup);

  /* ── Plant ── */
  const plantGroup = new THREE.Group();
  plantGroup.position.set(1.48, 0.822, -0.46);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.16, 20), mat('#a05a2a', 0.75));
  pot.position.y = 0.08; pot.castShadow = true; plantGroup.add(pot);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.096, 20), mat('#2d1a0a', 0.9));
  soil.rotation.x = -Math.PI / 2; soil.position.y = 0.154; plantGroup.add(soil);
  const leafMat = mat('#2d6a2d', 0.6);
  [[0,0.22,0,0.1],[-0.06,0.2,0.05,0.075],[0.06,0.21,-0.04,0.08],[0,0.3,0.02,0.065]].forEach(([x,y,z,r]) => {
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), leafMat);
    leaf.position.set(x, y, z); leaf.castShadow = true; plantGroup.add(leaf);
  });
  scene.add(plantGroup);

  /* ── Cable ── */
  const cablePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.52, 0.825, 0.0),
    new THREE.Vector3(0.4, 0.823, 0.22),
    new THREE.Vector3(0.1, 0.822, 0.3),
    new THREE.Vector3(0.0, 0.823, 0.22),
    new THREE.Vector3(0.0, 0.823, -0.28),
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cablePath, 40, 0.007, 8, false), mat('#111', 0.85));
  cable.castShadow = true; scene.add(cable);

  return { screenMesh, screenMat, screenGlow, SCREEN_W, SCREEN_H };
}

/* ─────────────────────────── Camera paths ───────────────────────── */
const CAM_OVERVIEW  = new THREE.Vector3(0.4,  2.1, 4.1);
const TGT_OVERVIEW  = new THREE.Vector3(0,    0.95, -0.15);

// End position: very close to the screen, so the screen fills the view
const CAM_ZOOM_END  = new THREE.Vector3(0,    1.145, 0.46);
const TGT_ZOOM_END  = new THREE.Vector3(0,    1.145, 0.225);

/* ─────────────────────────── Component ─────────────────────────── */
export default function DeskScene({ phase, onZoomComplete, onScreenRect }) {
  const mountRef   = useRef(null);
  const phaseRef   = useRef(phase);
  phaseRef.current = phase;
  const onZoomRef  = useRef(onZoomComplete);
  onZoomRef.current = onZoomComplete;
  const onRectRef  = useRef(onScreenRect);
  onRectRef.current = onScreenRect;

  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#c9ccd2');
    scene.fog = new THREE.FogExp2('#c9ccd2', 0.055);

    const { clientWidth: W, clientHeight: H } = container;
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 30);
    camera.position.copy(CAM_OVERVIEW);
    camera.lookAt(TGT_OVERVIEW);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type   = THREE.PCFSoftShadowMap;
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const { screenMesh, screenMat, screenGlow, SCREEN_W, SCREEN_H } = buildDesk(scene);

    // Screen corner world positions (we update these every frame)
    const screenCorners = [
      new THREE.Vector3(-SCREEN_W / 2, -SCREEN_H / 2, 0),
      new THREE.Vector3( SCREEN_W / 2, -SCREEN_H / 2, 0),
      new THREE.Vector3( SCREEN_W / 2,  SCREEN_H / 2, 0),
      new THREE.Vector3(-SCREEN_W / 2,  SCREEN_H / 2, 0),
    ];

    function getScreenRect() {
      const rW = renderer.domElement.clientWidth;
      const rH = renderer.domElement.clientHeight;
      const rect = renderer.domElement.getBoundingClientRect();
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      screenCorners.forEach(local => {
        const world = local.clone();
        screenMesh.localToWorld(world);
        const ndc = world.clone().project(camera);
        const sx = (ndc.x + 1) / 2 * rW + rect.left;
        const sy = (-ndc.y + 1) / 2 * rH + rect.top;
        minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
      });
      return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
    }

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer   = new THREE.Vector2();
    let isHover = false, parallaxX = 0, parallaxY = 0;
    let zoomTriggered = false, zoomT = 0, zoomDone = false;

    const onMove = e => {
      if (phaseRef.current !== 'desk') return;
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x =  ((e.clientX - r.left) / r.width)  * 2 - 1;
      pointer.y = -((e.clientY - r.top)  / r.height) * 2 + 1;
      parallaxX = pointer.x * 0.18;
      parallaxY = pointer.y * 0.08;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(screenMesh);
      isHover = hit.length > 0;
      setHovering(isHover);
      renderer.domElement.style.cursor = isHover ? 'pointer' : 'default';
    };

    const onClick = e => {
      if (phaseRef.current !== 'desk' || zoomTriggered) return;
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x =  ((e.clientX - r.left) / r.width)  * 2 - 1;
      pointer.y = -((e.clientY - r.top)  / r.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObject(screenMesh).length > 0) {
        retroAudio.openWindow();
        zoomTriggered = true;
      }
    };

    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      const nW = container.clientWidth, nH = container.clientHeight;
      camera.aspect = nW / nH; camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
    };
    window.addEventListener('resize', onResize);

    const curLook = TGT_OVERVIEW.clone();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (zoomTriggered && !zoomDone) {
        zoomT = Math.min(zoomT + 0.018, 1);
        const e = zoomT < 0.5 ? 2 * zoomT * zoomT : -1 + (4 - 2 * zoomT) * zoomT; // ease-in-out
        camera.position.lerpVectors(CAM_OVERVIEW, CAM_ZOOM_END, e);
        curLook.lerpVectors(TGT_OVERVIEW, TGT_ZOOM_END, e);
        screenMat.emissiveIntensity = THREE.MathUtils.lerp(screenMat.emissiveIntensity, 1.6, 0.06);
        screenGlow.intensity = THREE.MathUtils.lerp(screenGlow.intensity, 2.0, 0.06);

        // Report screen rect every frame during zoom so the OS panel can follow along
        if (onRectRef.current) onRectRef.current(getScreenRect());

        if (zoomT >= 1 && !zoomDone) {
          zoomDone = true;
          if (onZoomRef.current) onZoomRef.current();
        }
      } else if (phaseRef.current === 'os') {
        // Frozen at zoom-end — keep reporting rect for the OS overlay
        camera.position.lerp(CAM_ZOOM_END, 0.08);
        curLook.lerp(TGT_ZOOM_END, 0.08);
        if (onRectRef.current) onRectRef.current(getScreenRect());
      } else {
        // Overview mode with parallax
        const desiredPos = new THREE.Vector3(
          CAM_OVERVIEW.x + parallaxX,
          CAM_OVERVIEW.y + parallaxY * 0.5,
          CAM_OVERVIEW.z
        );
        camera.position.lerp(desiredPos, 0.07);
        curLook.lerp(TGT_OVERVIEW, 0.07);
        const targetE = isHover ? 1.0 : 0.55;
        screenMat.emissiveIntensity = THREE.MathUtils.lerp(screenMat.emissiveIntensity, targetE, 0.1);
        screenGlow.intensity = THREE.MathUtils.lerp(screenGlow.intensity, isHover ? 1.0 : 0.65, 0.1);
      }

      camera.lookAt(curLook);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div ref={mountRef} style={{ position: 'absolute', inset: 0 }}>
      {hovering && phase === 'desk' && (
        <div className="monitor-hover-label">Click to open RojanOS →</div>
      )}
    </div>
  );
}
