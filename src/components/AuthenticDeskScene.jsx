import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three-stdlib';
import { CSS3DRenderer, CSS3DObject } from 'three-stdlib';
import { retroAudio } from '../utils/retroAudio';
import RojanOS from './RojanOS';

export default function AuthenticDeskScene() {
  const containerRef = useRef(null);
  const [inMonitor, setInMonitor] = useState(false);
  const inMonitorRef = useRef(false);
  inMonitorRef.current = inMonitor;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth;
    let height = container.clientHeight;

    const scene = new THREE.Scene();
    const cssScene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(35, width / height, 10, 900000);

    const POS_DESK = new THREE.Vector3(0, 1800, 5500);
    const TGT_DESK = new THREE.Vector3(0, 500, 0);

    const POS_MONITOR = new THREE.Vector3(0, 950, 2000);
    const TGT_MONITOR = new THREE.Vector3(0, 950, 0);

    const curPos = POS_DESK.clone();
    const curTgt = TGT_DESK.clone();

    camera.position.copy(curPos);
    camera.lookAt(curTgt);

    // CSS3D Renderer (must be in front so HTML content is fully visible and interactive)
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(width, height);
    cssRenderer.domElement.style.position = 'absolute';
    cssRenderer.domElement.style.top = '0';
    cssRenderer.domElement.style.left = '0';
    cssRenderer.domElement.style.zIndex = '2'; // Front layer!
    cssRenderer.domElement.style.pointerEvents = 'auto';
    container.appendChild(cssRenderer.domElement);

    // WebGL Renderer (Behind CSS3D so it doesn't occlude HTML screen)
    const glRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    glRenderer.setSize(width, height);
    glRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    glRenderer.domElement.style.position = 'absolute';
    glRenderer.domElement.style.top = '0';
    glRenderer.domElement.style.left = '0';
    glRenderer.domElement.style.zIndex = '1'; // Behind layer!
    container.appendChild(glRenderer.domElement);

    const gltfLoader = new GLTFLoader();
    const texLoader = new THREE.TextureLoader();

    const loadBakedModel = (modelUrl, texUrl) => {
      texLoader.load(texUrl, (tex) => {
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        gltfLoader.load(modelUrl, (gltf) => {
          gltf.scene.traverse((child) => {
            if (child.isMesh) {
              child.scale.set(900, 900, 900);
              child.material = mat;
            }
          });
          scene.add(gltf.scene);
        });
      });
    };

    // Load Computer with patched baked texture (ROJAN ROY on bezel), room & decor
    loadBakedModel('/assets/models/Computer/computer_setup.glb', '/assets/models/Computer/baked_computer.jpg?v=1795762109322');
    loadBakedModel('/assets/models/World/environment.glb', '/assets/models/World/baked_environment.jpg');
    loadBakedModel('/assets/models/Decor/decor.glb', '/assets/models/Decor/baked_decor_modified.jpg');

    // Create the exact CSS3D Object for RojanOS
    const screenElement = document.getElementById('css3d-os-container');
    if (screenElement) {
      screenElement.style.display = 'block';
      const cssObject = new CSS3DObject(screenElement);
      // Exact position and rotation:
      cssObject.position.set(0, 950, 255);
      cssObject.rotation.set(-3 * (Math.PI / 180), 0, 0);
      cssScene.add(cssObject);
    }

    let mouseX = 0;
    let mouseY = 0;

    const onMouseMove = (e) => {
      mouseX = (e.clientX / width - 0.5) * 2;
      mouseY = (e.clientY / height - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouseMove);

    const onResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      glRenderer.setSize(width, height);
      cssRenderer.setSize(width, height);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      const targetPos = inMonitorRef.current ? POS_MONITOR : POS_DESK;
      const targetTgt = inMonitorRef.current ? TGT_MONITOR : TGT_DESK;

      const offsetX = inMonitorRef.current ? 0 : mouseX * 220;
      const offsetY = inMonitorRef.current ? 0 : -mouseY * 120;

      curPos.x += (targetPos.x + offsetX - curPos.x) * 0.055;
      curPos.y += (targetPos.y + offsetY - curPos.y) * 0.055;
      curPos.z += (targetPos.z - curPos.z) * 0.055;

      curTgt.x += (targetTgt.x - curTgt.x) * 0.055;
      curTgt.y += (targetTgt.y - curTgt.y) * 0.055;
      curTgt.z += (targetTgt.z - curTgt.z) * 0.055;

      camera.position.copy(curPos);
      camera.lookAt(curTgt);

      glRenderer.render(scene, camera);
      cssRenderer.render(cssScene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      if (glRenderer.domElement.parentNode === container) {
        container.removeChild(glRenderer.domElement);
      }
      if (cssRenderer.domElement.parentNode === container) {
        container.removeChild(cssRenderer.domElement);
      }
      glRenderer.dispose();
    };
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#000' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute' }} />

      {/* Control Pill */}
      <div
        style={{
          position: 'absolute',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 100,
          background: 'rgba(0,0,0,0.85)',
          border: '1px solid #4ade80',
          padding: '8px 20px',
          borderRadius: '30px',
          fontFamily: 'monospace',
          fontSize: '13px',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: '0 4px 25px rgba(0,0,0,0.8)',
        }}
      >
        <span>ROJAN ROY // 3D WORKSPACE</span>
        <button
          type="button"
          onClick={() => {
            retroAudio.click();
            setInMonitor((m) => !m);
          }}
          style={{
            background: inMonitor ? '#22c55e' : '#374151',
            color: inMonitor ? '#000' : '#fff',
            border: 'none',
            padding: '6px 16px',
            borderRadius: '20px',
            cursor: 'pointer',
            fontWeight: 700,
            fontFamily: 'monospace',
            transition: 'all 0.2s',
          }}
        >
          {inMonitor ? '← Zoom Out to Desk' : 'Zoom into Monitor →'}
        </button>
      </div>

      {/* 1280x1024 virtual CRT screen container mounted into CSS3DObject */}
      <div
        id="css3d-os-container"
        style={{
          width: '1280px',
          height: '1024px',
          display: 'none',
          boxSizing: 'border-box',
          padding: '32px',
          background: '#008080',
          overflow: 'hidden',
        }}
      >
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
          <RojanOS onBackToDesk={() => setInMonitor(false)} />
        </div>
      </div>
    </div>
  );
}
