import { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  Text,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import "./App.css";

// ─── Constantes globales ───────────────────────────────────────────────────
const LUNA_RADIUS = 18;
const ROVER_SPEED = 0.008;

// ─── Helpers: materiales PBR reutilizables ─────────────────────────────────
function metalMat(color, roughness = 0.3, metalness = 0.85) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUPERFICIE LUNAR
// ═══════════════════════════════════════════════════════════════════════════
function LunarSurface() {
  const meshRef = useRef();
  // Bump procedural via vertex shader workaround: usamos displacementMap falso
  // con un canvas texture gris para simular irregularidades
  const bumpTex = useRef(null);
  useEffect(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    // Ruido simple de capa sobre capa
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 8 + 1;
      const g = Math.floor(Math.random() * 60 + 80);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fill();
    }
    bumpTex.current = new THREE.CanvasTexture(canvas);
    if (meshRef.current) {
      meshRef.current.material.bumpMap = bumpTex.current;
      meshRef.current.material.bumpScale = 0.4;
      meshRef.current.material.needsUpdate = true;
    }
  }, []);

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80, 64, 64]} />
      <meshStandardMaterial color="#9e9e8a" roughness={0.95} metalness={0.05} />
    </mesh>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CRÁTER
// ═══════════════════════════════════════════════════════════════════════════
function Crater({ position, radius = 2 }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[radius * 0.7, radius, 32]} />
        <meshStandardMaterial color="#7a7a6a" roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ROCA LUNAR
// ═══════════════════════════════════════════════════════════════════════════
function Rock({ position, scale = 1 }) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.4, 0]} />
      <meshStandardMaterial color="#8a8878" roughness={0.9} metalness={0.05} />
    </mesh>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PANEL SOLAR (jerarquía: soporte → panel × 2)
// ═══════════════════════════════════════════════════════════════════════════
function SolarPanel({ position, rotation = [0, 0, 0] }) {
  const panelRef = useRef();
  useFrame(({ clock }) => {
    if (panelRef.current) {
      // Los paneles oscilan levemente para seguir la "luz solar"
      panelRef.current.rotation.x =
        Math.sin(clock.getElapsedTime() * 0.2) * 0.08;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Soporte vertical */}
      <mesh castShadow>
        <cylinderGeometry args={[0.05, 0.05, 2, 8]} />
        {metalMat("#aaaaaa", 0.4, 0.7)}
      </mesh>
      {/* Barra horizontal */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 2.2, 8]} rotation={[0, 0, Math.PI / 2]} />
        {metalMat("#aaaaaa", 0.4, 0.7)}
      </mesh>
      {/* Paneles */}
      <group ref={panelRef} position={[0, 1.1, 0]}>
        {[-0.6, 0.6].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} castShadow>
            <boxGeometry args={[1.0, 0.02, 0.6]} />
            <meshStandardMaterial
              color="#1a2f6b"
              roughness={0.15}
              metalness={0.8}
              emissive="#0a1a3a"
              emissiveIntensity={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ANTENA (jerarquía: base → mástil → plato)
// ═══════════════════════════════════════════════════════════════════════════
function Antenna({ position }) {
  const dishRef = useRef();
  useFrame(({ clock }) => {
    if (dishRef.current) {
      dishRef.current.rotation.y = clock.getElapsedTime() * 0.4;
    }
  });
  return (
    <group position={position}>
      {/* Base */}
      <mesh castShadow>
        <cylinderGeometry args={[0.2, 0.3, 0.1, 16]} />
        {metalMat("#888888")}
      </mesh>
      {/* Mástil */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 2.0, 8]} />
        {metalMat("#aaaaaa")}
      </mesh>
      {/* Plato giratorio */}
      <group ref={dishRef} position={[0, 2.1, 0]}>
        <mesh rotation={[Math.PI / 4, 0, 0]} castShadow>
          <coneGeometry args={[0.5, 0.25, 32, 1, true]} />
          <meshStandardMaterial color="#cccccc" roughness={0.2} metalness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BASE LUNAR (módulo habitacional)
// ═══════════════════════════════════════════════════════════════════════════
function LunarBase() {
  return (
    <group position={[-8, 0, -6]}>
      {/* Cúpula principal */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[2.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#d0cfc0" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Base cilíndrica */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[2.2, 2.2, 0.8, 32]} />
        {metalMat("#b8b8a8", 0.5, 0.5)}
      </mesh>
      {/* Ventanas */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => (
        <mesh
          key={i}
          position={[Math.sin(angle) * 2.18, 1.1, Math.cos(angle) * 2.18]}
          rotation={[0, angle, 0]}
          castShadow
        >
          <circleGeometry args={[0.3, 16]} />
          <meshStandardMaterial
            color="#88ccff"
            roughness={0.05}
            metalness={0.1}
            emissive="#4488ff"
            emissiveIntensity={0.6}
          />
        </mesh>
      ))}
      {/* Túnel de acceso */}
      <mesh position={[2.5, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 2.8, 16]} />
        {metalMat("#c0c0b0", 0.5, 0.4)}
      </mesh>
      {/* Accesorios */}
      <SolarPanel position={[4.5, 0, -1]} rotation={[0, 0.3, 0]} />
      <SolarPanel position={[4.5, 0, 1]} rotation={[0, -0.3, 0]} />
      <Antenna position={[-1, 0, -2.5]} />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ROVER LUNAR (jerarquía: cuerpo → ruedas × 4 → panel → cámara)
// ═══════════════════════════════════════════════════════════════════════════
function LunarRover({ isMoving }) {
  const roverRef = useRef();
  const wheelRefs = useRef([]);
  const angleRef = useRef(0);

  useFrame(() => {
    if (!isMoving || !roverRef.current) return;
    angleRef.current += ROVER_SPEED;
    const a = angleRef.current;
    roverRef.current.position.x = Math.sin(a) * LUNA_RADIUS * 0.25;
    roverRef.current.position.z = Math.cos(a) * LUNA_RADIUS * 0.25;
    roverRef.current.rotation.y = -a + Math.PI;

    // Ruedas giran
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.z -= 0.08;
    });
  });

  return (
    <group ref={roverRef} position={[4, 0.35, 4]}>
      {/* Chasis */}
      <mesh castShadow>
        <boxGeometry args={[1.6, 0.25, 0.9]} />
        {metalMat("#c8c820", 0.4, 0.6)}
      </mesh>
      {/* Panel solar del rover */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.2, 0.04, 0.7]} />
        <meshStandardMaterial color="#1a2f6b" roughness={0.15} metalness={0.8} emissive="#0a1a3a" emissiveIntensity={0.3} />
      </mesh>
      {/* Mástil de cámara */}
      <mesh position={[0.5, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
        {metalMat("#888888")}
      </mesh>
      {/* Cámara */}
      <mesh position={[0.5, 0.9, 0]} castShadow>
        <boxGeometry args={[0.12, 0.1, 0.14]} />
        {metalMat("#333333", 0.2, 0.9)}
      </mesh>
      {/* Ojo de cámara */}
      <mesh position={[0.5, 0.9, 0.08]} castShadow>
        <circleGeometry args={[0.04, 16]} />
        <meshStandardMaterial color="#111111" roughness={0.1} metalness={1} />
      </mesh>
      {/* 4 ruedas */}
      {[
        [-0.6, -0.18, 0.5],
        [0.6, -0.18, 0.5],
        [-0.6, -0.18, -0.5],
        [0.6, -0.18, -0.5],
      ].map((pos, i) => (
        <mesh
          key={i}
          ref={(el) => (wheelRefs.current[i] = el)}
          position={pos}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.2, 0.2, 0.12, 16]} />
          {metalMat("#555544", 0.8, 0.3)}
        </mesh>
      ))}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ASTRONAUTA (jerarquía: cuerpo → cabeza → brazos × 2 → piernas × 2)
// ═══════════════════════════════════════════════════════════════════════════
function Astronaut({ position, isWalking }) {
  const groupRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const bodyRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!isWalking) return;

    const swing = Math.sin(t * 2.5) * 0.35;
    if (leftArmRef.current)  leftArmRef.current.rotation.x  =  swing;
    if (rightArmRef.current) rightArmRef.current.rotation.x = -swing;
    if (leftLegRef.current)  leftLegRef.current.rotation.x  = -swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x =  swing;
    if (bodyRef.current)     bodyRef.current.rotation.y     =  Math.sin(t * 2.5) * 0.05;

    // Caminar en círculo pequeño
    if (groupRef.current) {
      groupRef.current.position.x = position[0] + Math.sin(t * 0.5) * 2.5;
      groupRef.current.position.z = position[2] + Math.cos(t * 0.5) * 2.5;
      groupRef.current.rotation.y = -t * 0.5 + Math.PI;
    }
  });

  const suitColor = "#e8e8e0";
  const visColor  = "#88ccff";

  return (
    <group ref={groupRef} position={position}>
      <group ref={bodyRef}>
        {/* Torso */}
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[0.38, 0.42, 0.28]} />
          <meshStandardMaterial color={suitColor} roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Mochila */}
        <mesh position={[0, 0.9, -0.16]} castShadow>
          <boxGeometry args={[0.28, 0.35, 0.1]} />
          {metalMat("#cccccc", 0.4, 0.5)}
        </mesh>
        {/* Cabeza / casco */}
        <mesh position={[0, 1.3, 0]} castShadow>
          <sphereGeometry args={[0.18, 24, 24]} />
          <meshStandardMaterial color={suitColor} roughness={0.5} metalness={0.1} />
        </mesh>
        {/* Visor */}
        <mesh position={[0, 1.3, 0.12]} castShadow>
          <sphereGeometry args={[0.13, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={visColor} roughness={0.05} metalness={0.2} transparent opacity={0.7} emissive="#4488ff" emissiveIntensity={0.25} />
        </mesh>
        {/* Brazo izquierdo */}
        <group ref={leftArmRef} position={[-0.24, 0.95, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <capsuleGeometry args={[0.07, 0.28, 8, 8]} />
            <meshStandardMaterial color={suitColor} roughness={0.6} metalness={0.1} />
          </mesh>
        </group>
        {/* Brazo derecho */}
        <group ref={rightArmRef} position={[0.24, 0.95, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <capsuleGeometry args={[0.07, 0.28, 8, 8]} />
            <meshStandardMaterial color={suitColor} roughness={0.6} metalness={0.1} />
          </mesh>
        </group>
        {/* Pierna izquierda */}
        <group ref={leftLegRef} position={[-0.1, 0.62, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.32, 8, 8]} />
            <meshStandardMaterial color={suitColor} roughness={0.6} metalness={0.1} />
          </mesh>
        </group>
        {/* Pierna derecha */}
        <group ref={rightLegRef} position={[0.1, 0.62, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.32, 8, 8]} />
            <meshStandardMaterial color={suitColor} roughness={0.6} metalness={0.1} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PLANETA EN EL FONDO (Tierra / gigante gaseoso)
// ═══════════════════════════════════════════════════════════════════════════
function DistantPlanet() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.03;
  });
  return (
    <group ref={ref} position={[35, 20, -55]}>
      <mesh castShadow>
        <sphereGeometry args={[10, 48, 48]} />
        <meshStandardMaterial
          color="#2255aa"
          roughness={0.7}
          metalness={0.0}
          emissive="#112244"
          emissiveIntensity={0.15}
        />
      </mesh>
      {/* Atmósfera */}
      <mesh>
        <sphereGeometry args={[10.5, 48, 48]} />
        <meshStandardMaterial
          color="#4488ff"
          roughness={1}
          metalness={0}
          transparent
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ILUMINACIÓN
// ═══════════════════════════════════════════════════════════════════════════
function Lighting({ ambientIntensity }) {
  return (
    <>
      {/* Luz solar dura desde el lateral */}
      <directionalLight
        position={[30, 25, -10]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.1}
        shadow-camera-far={100}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        color="#fff5e0"
      />
      {/* Luz de relleno suave (simulando reflexión de la Tierra) */}
      <directionalLight position={[-15, 5, 20]} intensity={0.3} color="#aabbff" />
      {/* Ambiente */}
      <ambientLight intensity={ambientIntensity} color="#334466" />
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ESCENA PRINCIPAL
// ═══════════════════════════════════════════════════════════════════════════
function Scene({ roverMoving, astronautWalking, ambientIntensity }) {
  return (
    <>
      <Lighting ambientIntensity={ambientIntensity} />
      <Stars radius={120} depth={60} count={4000} factor={4} fade speed={0.5} />
      <DistantPlanet />
      <LunarSurface />

      {/* Cráteres decorativos */}
      <Crater position={[10, 0.01, 8]}  radius={2.5} />
      <Crater position={[-12, 0.01, 10]} radius={1.8} />
      <Crater position={[5, 0.01, -12]}  radius={3.0} />

      {/* Rocas esparcidas */}
      {[
        [3, 0, 7], [-5, 0, 3], [8, 0, -3], [-3, 0, 9],
        [12, 0, 2], [-9, 0, -5], [0, 0, -8], [6, 0, 12],
        [-14, 0, 6], [15, 0, -6],
      ].map((pos, i) => (
        <Rock key={i} position={pos} scale={0.6 + Math.random() * 0.8} />
      ))}

      {/* Base lunar con paneles y antena */}
      <LunarBase />

      {/* Paneles solares adicionales cerca del centro */}
      <SolarPanel position={[2, 0, -5]}  rotation={[0, 0.5, 0]} />
      <SolarPanel position={[-2, 0, -5]} rotation={[0, -0.5, 0]} />

      {/* Rover */}
      <LunarRover isMoving={roverMoving} />

      {/* Dos astronautas */}
      <Astronaut position={[2, 0, 2]}   isWalking={astronautWalking} />
      <Astronaut position={[-2, 0, 3]}  isWalking={astronautWalking} />

      {/* Etiqueta flotante */}
      <Text
        position={[-8, 4.2, -6]}
        fontSize={0.4}
        color="#88ccff"
        anchorX="center"
        anchorY="middle"
        outlineColor="#000033"
        outlineWidth={0.03}
      >
        BASE LUNAR ALPHA-1
      </Text>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [roverMoving,      setRoverMoving]      = useState(true);
  const [astronautWalking, setAstronautWalking] = useState(true);
  const [ambientIntensity, setAmbientIntensity] = useState(0.25);
  const [showHUD,          setShowHUD]          = useState(true);

  return (
    <div className="app-root">
      {/* ── Canvas 3D ───────────────────────────────────────── */}
      <Canvas
        shadows
        camera={{ position: [12, 8, 18], fov: 55, near: 0.1, far: 500 }}
        className="canvas-3d"
      >
        <Suspense fallback={null}>
          <Scene
            roverMoving={roverMoving}
            astronautWalking={astronautWalking}
            ambientIntensity={ambientIntensity}
          />
          <OrbitControls
            enablePan
            enableZoom
            enableRotate
            minDistance={4}
            maxDistance={80}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2.1}
          />
        </Suspense>
      </Canvas>

      {/* ── HUD de controles ────────────────────────────────── */}
      {showHUD && (
        <div className="hud">
          <div className="hud-title">
            <span className="hud-dot" /> CONTROL DE MISIÓN
          </div>

          <div className="hud-section">
            <span className="hud-label">ROVER</span>
            <button
              className={`hud-btn ${roverMoving ? "active" : ""}`}
              onClick={() => setRoverMoving((v) => !v)}
            >
              {roverMoving ? "⏸ DETENER" : "▶ ACTIVAR"}
            </button>
          </div>

          <div className="hud-section">
            <span className="hud-label">ASTRONAUTAS</span>
            <button
              className={`hud-btn ${astronautWalking ? "active" : ""}`}
              onClick={() => setAstronautWalking((v) => !v)}
            >
              {astronautWalking ? "⏸ DETENER" : "▶ ACTIVAR"}
            </button>
          </div>

          <div className="hud-section">
            <span className="hud-label">
              LUZ AMBIENTE &nbsp;<code>{ambientIntensity.toFixed(2)}</code>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={ambientIntensity}
              onChange={(e) => setAmbientIntensity(Number(e.target.value))}
              className="hud-slider"
            />
          </div>

          <div className="hud-hint">
            🖱 Arrastrar · Scroll zoom · Click derecho paneo
          </div>
        </div>
      )}

      {/* ── Botón toggle HUD ────────────────────────────────── */}
      <button
        className="hud-toggle"
        onClick={() => setShowHUD((v) => !v)}
        title={showHUD ? "Ocultar controles" : "Mostrar controles"}
      >
        {showHUD ? "✕" : "☰"}
      </button>
    </div>
  );
}
