'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, Eye, Sparkles, Building2, Home } from 'lucide-react';

interface Interactive3DViewerProps {
  title?: string;
  subtitle?: string;
  className?: string;
}

export default function Interactive3DViewer({
  title = 'Mô Phỏng 3D Không Gian Nội Thất Căn Hộ & Biệt Thự',
  subtitle = 'Xoay 360° để trải nghiệm chi tiết phòng khách gỗ óc chó, sofa cao cấp, vách đá marble và cửa kính panorama',
  className = '',
}: Interactive3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isRotating, setIsRotating] = useState(true);
  const [activeModel, setActiveModel] = useState<'apartment' | 'villa'>('apartment');

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#121110');

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(6, 4.5, 7.5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mountRef.current.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xfff5ea, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xf5d996, 2.8); // Warm Afternoon Sunlight
    sunLight.position.set(8, 12, 6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    const cozyLight = new THREE.PointLight(0xffaa44, 2.0, 12);
    cozyLight.position.set(-2, 3, -1);
    scene.add(cozyLight);

    // Root Group
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    // Materials
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x4a3324, roughness: 0.3, metalness: 0.1 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0xe5e0d8, roughness: 0.8 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.6 });
    const rugMat = new THREE.MeshStandardMaterial({ color: 0xded8cd, roughness: 0.9 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf2eee9, roughness: 0.5 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xdedcd7, roughness: 0.15, metalness: 0.1 });
    const tvMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.8 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
    const plantMat = new THREE.MeshStandardMaterial({ color: 0x2e5a27, roughness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.1, metalness: 0.7 });

    // 1. FLOOR & RUG
    const floorGeo = new THREE.BoxGeometry(8, 0.12, 8);
    const floorMesh = new THREE.Mesh(floorGeo, walnutMat);
    floorMesh.position.y = -0.06;
    floorMesh.receiveShadow = true;
    roomGroup.add(floorMesh);

    const rugGeo = new THREE.BoxGeometry(4.8, 0.04, 3.8);
    const rugMesh = new THREE.Mesh(rugGeo, rugMat);
    rugMesh.position.set(0, 0.02, 0.4);
    rugMesh.receiveShadow = true;
    roomGroup.add(rugMesh);

    // 2. WALLS & WINDOW PANELS
    // Back Wall
    const backWallGeo = new THREE.BoxGeometry(8, 4.2, 0.15);
    const backWallMesh = new THREE.Mesh(backWallGeo, wallMat);
    backWallMesh.position.set(0, 2.04, -3.92);
    backWallMesh.receiveShadow = true;
    roomGroup.add(backWallMesh);

    // Left Wall with Panorama Glass Window
    const leftWallGeo = new THREE.BoxGeometry(0.15, 4.2, 2.5);
    const leftWallMesh = new THREE.Mesh(leftWallGeo, wallMat);
    leftWallMesh.position.set(-3.92, 2.04, -2.67);
    roomGroup.add(leftWallMesh);

    const windowGlassGeo = new THREE.BoxGeometry(0.05, 3.2, 5.2);
    const windowGlassMesh = new THREE.Mesh(windowGlassGeo, glassMat);
    windowGlassMesh.position.set(-3.92, 2.1, 1.2);
    roomGroup.add(windowGlassMesh);

    // 3. SOFA SUITE (L-SHAPED MODULAR SOFA)
    const sofaMainGeo = new THREE.BoxGeometry(3.6, 0.5, 1.2);
    const sofaMain = new THREE.Mesh(sofaMainGeo, sofaMat);
    sofaMain.position.set(0, 0.29, -1.8);
    sofaMain.castShadow = true;
    sofaMain.receiveShadow = true;
    roomGroup.add(sofaMain);

    const sofaBackGeo = new THREE.BoxGeometry(3.6, 0.7, 0.35);
    const sofaBack = new THREE.Mesh(sofaBackGeo, sofaMat);
    sofaBack.position.set(0, 0.75, -2.25);
    sofaBack.castShadow = true;
    roomGroup.add(sofaBack);

    // L-Corner Extension
    const sofaCornerGeo = new THREE.BoxGeometry(1.2, 0.5, 1.8);
    const sofaCorner = new THREE.Mesh(sofaCornerGeo, sofaMat);
    sofaCorner.position.set(1.2, 0.29, -0.6);
    sofaCorner.castShadow = true;
    roomGroup.add(sofaCorner);

    // Pillows
    const pillow1Geo = new THREE.BoxGeometry(0.45, 0.45, 0.15);
    const pillow1 = new THREE.Mesh(pillow1Geo, pillowMat);
    pillow1.position.set(-1.1, 0.72, -1.95);
    pillow1.rotation.y = 0.2;
    pillow1.castShadow = true;
    roomGroup.add(pillow1);

    const pillow2 = new THREE.Mesh(pillow1Geo, pillowMat);
    pillow2.position.set(1.1, 0.72, -1.95);
    pillow2.rotation.y = -0.25;
    pillow2.castShadow = true;
    roomGroup.add(pillow2);

    // 4. TV MEDIA WALL & MARBLE PANEL
    const marblePanelGeo = new THREE.BoxGeometry(4.2, 3.2, 0.08);
    const marblePanel = new THREE.Mesh(marblePanelGeo, marbleMat);
    marblePanel.position.set(-0.4, 2.0, 3.86);
    roomGroup.add(marblePanel);

    const tvScreenGeo = new THREE.BoxGeometry(2.6, 1.45, 0.06);
    const tvScreen = new THREE.Mesh(tvScreenGeo, tvMat);
    tvScreen.position.set(-0.4, 2.3, 3.78);
    tvScreen.castShadow = true;
    roomGroup.add(tvScreen);

    const mediaConsoleGeo = new THREE.BoxGeometry(3.6, 0.4, 0.7);
    const mediaConsole = new THREE.Mesh(mediaConsoleGeo, walnutMat);
    mediaConsole.position.set(-0.4, 0.4, 3.45);
    mediaConsole.castShadow = true;
    roomGroup.add(mediaConsole);

    // 5. COFFEE TABLE & DECORATIONS
    const coffeeTableGeo = new THREE.BoxGeometry(1.8, 0.12, 1.0);
    const coffeeTable = new THREE.Mesh(coffeeTableGeo, walnutMat);
    coffeeTable.position.set(-0.4, 0.36, 0.3);
    coffeeTable.castShadow = true;
    roomGroup.add(coffeeTable);

    const coffeeLegGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.3);
    const coffeeLegPositions = [
      [-1.2, 0.15, -0.1],
      [0.4, 0.15, -0.1],
      [-1.2, 0.15, 0.7],
      [0.4, 0.15, 0.7],
    ];
    coffeeLegPositions.forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(coffeeLegGeo, brassMat);
      leg.position.set(x, y, z);
      leg.castShadow = true;
      roomGroup.add(leg);
    });

    // Vase on Coffee Table
    const vaseGeo = new THREE.CylinderGeometry(0.1, 0.07, 0.35, 24);
    const vaseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });
    const vase = new THREE.Mesh(vaseGeo, vaseMat);
    vase.position.set(-0.2, 0.58, 0.3);
    vase.castShadow = true;
    roomGroup.add(vase);

    // 6. ARC FLOOR LAMP (ĐÈN CÂY KIM LOẠI UỐN CONG)
    const lampBaseGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.06, 32);
    const lampBase = new THREE.Mesh(lampBaseGeo, brassMat);
    lampBase.position.set(-2.8, 0.04, -2.4);
    roomGroup.add(lampBase);

    const lampPoleGeo = new THREE.CylinderGeometry(0.03, 0.03, 3.2);
    const lampPole = new THREE.Mesh(lampPoleGeo, brassMat);
    lampPole.position.set(-2.8, 1.6, -2.4);
    roomGroup.add(lampPole);

    const lampShadeGeo = new THREE.ConeGeometry(0.35, 0.3, 32);
    const lampShade = new THREE.Mesh(lampShadeGeo, brassMat);
    lampShade.position.set(-2.2, 3.0, -1.8);
    lampShade.rotation.x = Math.PI;
    roomGroup.add(lampShade);

    // 7. LUSH GREENERY PLANTER (CHẬU CÂY XANH TRONG NHÀ)
    const potGeo = new THREE.CylinderGeometry(0.3, 0.22, 0.6, 24);
    const potMat = new THREE.MeshStandardMaterial({ color: 0xdedcd7, roughness: 0.3 });
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(2.8, 0.3, 2.8);
    pot.castShadow = true;
    roomGroup.add(pot);

    const plantLeavesGeo = new THREE.SphereGeometry(0.55, 12, 12);
    const plantLeaves = new THREE.Mesh(plantLeavesGeo, plantMat);
    plantLeaves.position.set(2.8, 0.9, 2.8);
    plantLeaves.castShadow = true;
    roomGroup.add(plantLeaves);

    // Adjust camera view
    camera.lookAt(0, 1.2, 0);

    // Mouse Drag Rotation Logic
    let isMouseDown = false;
    let previousMousePosition = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      isMouseDown = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isMouseDown) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      roomGroup.rotation.y += deltaX * 0.007;
      roomGroup.rotation.x += deltaY * 0.003;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isMouseDown = false;
    };

    const domElem = mountRef.current;
    domElem.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // Touch Support for Mobile
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isMouseDown = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (!isMouseDown || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;
      roomGroup.rotation.y += deltaX * 0.007;
      roomGroup.rotation.x += deltaY * 0.003;
      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const handleTouchEnd = () => {
      isMouseDown = false;
    };

    domElem.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleTouchEnd);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (isRotating && !isMouseDown) {
        roomGroup.rotation.y += 0.004;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      domElem.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      domElem.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('resize', handleResize);
      if (domElem.contains(renderer.domElement)) {
        domElem.removeChild(renderer.domElement);
      }
    };
  }, [isRotating, activeModel]);

  return (
    <div className={`relative bg-luxury-dark border border-luxury-wood/40 overflow-hidden shadow-2xl ${className}`}>
      {/* Top Header Overlay */}
      <div className="absolute top-4 left-4 z-10 space-y-1 bg-luxury-dark/85 p-3.5 backdrop-blur-md border border-white/10 max-w-md">
        <div className="flex items-center gap-2 text-luxury-wood text-[10px] uppercase font-semibold tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Realtime 3D Architecture Canvas</span>
        </div>
        <h4 className="font-serif text-sm md:text-base font-semibold text-white">{title}</h4>
        <p className="text-[11px] text-white/70 leading-tight font-light">{subtitle}</p>
      </div>

      {/* Model Selector & Auto Rotation Toggle */}
      <div className="absolute top-4 right-4 z-10 flex flex-wrap items-center gap-2">
        <div className="flex bg-black/60 border border-white/15 p-0.5 backdrop-blur-md">
          <button
            onClick={() => setActiveModel('apartment')}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold transition-colors flex items-center gap-1 ${
              activeModel === 'apartment' ? 'bg-luxury-wood text-white' : 'text-white/70 hover:text-white'
            }`}
          >
            <Home className="w-3 h-3" />
            <span>Phòng Khách Căn Hộ</span>
          </button>

          <button
            onClick={() => setActiveModel('villa')}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold transition-colors flex items-center gap-1 ${
              activeModel === 'villa' ? 'bg-luxury-wood text-white' : 'text-white/70 hover:text-white'
            }`}
          >
            <Building2 className="w-3 h-3" />
            <span>Biệt Thự Penthouse</span>
          </button>
        </div>

        <button
          onClick={() => setIsRotating(!isRotating)}
          className="px-3 py-1.5 bg-luxury-dark/90 text-white text-[11px] uppercase tracking-wider font-semibold border border-luxury-wood/40 hover:bg-luxury-wood transition-colors flex items-center gap-1.5 backdrop-blur-md"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
          <span>{isRotating ? 'Tự Xoay 360°' : 'Tạm Dừng'}</span>
        </button>
      </div>

      {/* 3D WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-96 md:h-[480px] cursor-grab active:cursor-grabbing" />

      {/* Footer Instruction Overlay */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-4 py-1.5 bg-luxury-dark/85 text-white/90 text-[10px] uppercase tracking-widest border border-white/10 backdrop-blur-md flex items-center gap-2">
        <Eye className="w-3.5 h-3.5 text-luxury-wood" />
        <span>Kéo giữ chuột / vuốt tay để xoay quan sát toàn cảnh 3D 360°</span>
      </div>
    </div>
  );
}
