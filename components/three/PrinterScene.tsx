import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import logo from "@/assets/uraba3d-logo.png.asset.json";

// Scene measurements (world units)
const LOGO_W = 4;
const LOGO_H = (LOGO_W * 536) / 1284;
const BED_TOP = 0.42;
const THICK = 0.34;
const DEPTH_SLICES = 22;
const NOZZLE = 0.1;
const LAYERS = 120;
// Timing (seconds)
const PRINT_S = 15;
const HOLD_S = 5;
const CLEAR_S = 0.9;

type Hud = {
  layer: RefObject<HTMLSpanElement | null>;
  pct: RefObject<HTMLSpanElement | null>;
  bar: RefObject<HTMLDivElement | null>;
  status: RefObject<HTMLSpanElement | null>;
};

function useBedTexture(dark: boolean) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d");
    if (g) {
      g.fillStyle = dark ? "#1b1c18" : "#dcdacd";
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = dark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.12)";
      g.lineWidth = 2;
      for (let i = 0; i <= 512; i += 32) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 512);
        g.moveTo(0, i);
        g.lineTo(512, i);
        g.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 2);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [dark]);
}

function PrintedLogo({ dark, plane }: { dark: boolean; plane: THREE.Plane }) {
  const texture = useTexture(logo.url);
  const { front, inner } = useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const make = (color: string) =>
      new THREE.MeshStandardMaterial({
        map: texture,
        alphaTest: 0.5,
        color,
        roughness: 0.5,
        metalness: 0.05,
        side: THREE.DoubleSide,
        clippingPlanes: [plane],
      });
    return dark
      ? { front: make("#c9f73f"), inner: make("#7c9d1f") }
      : { front: make("#171812"), inner: make("#5b5d51") };
  }, [texture, dark, plane]);

  useEffect(
    () => () => {
      front.dispose();
      inner.dispose();
    },
    [front, inner],
  );

  return (
    <>
      {Array.from({ length: DEPTH_SLICES }, (_, i) => {
        const z = -THICK / 2 + (THICK * i) / (DEPTH_SLICES - 1);
        const edge = i === 0 || i === DEPTH_SLICES - 1;
        return (
          <mesh key={i} position={[0, LOGO_H / 2, z]} material={edge ? front : inner}>
            <planeGeometry args={[LOGO_W, LOGO_H]} />
          </mesh>
        );
      })}
    </>
  );
}

function Printer({
  dark,
  reduced,
  hud,
  onReady,
}: {
  dark: boolean;
  reduced: boolean;
  hud: Hud;
  onReady: () => void;
}) {
  const rig = useRef<THREE.Group>(null);
  const gantry = useRef<THREE.Group>(null);
  const bar = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const logoGroup = useRef<THREE.Group>(null);
  const spool = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  const clock = useRef(0);
  const ready = useRef(false);
  const bedTexture = useBedTexture(dark);

  const frame = dark ? "#42443d" : "#2b2c27";
  const metal = dark ? "#9a9c92" : "#8a8c82";
  const accent = "#c9f73f";

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    clock.current += dt;
    const cycle = PRINT_S + HOLD_S;
    const t = reduced ? PRINT_S + 1 : clock.current % cycle;
    const p = Math.min(1, t / PRINT_S);
    const printing = p < 1;
    const height = p * LOGO_H;

    // Gentle sway + pointer parallax
    if (rig.current) {
      const targetY =
        -0.36 + (reduced ? 0 : Math.sin(clock.current * 0.25) * 0.08 + state.pointer.x * 0.22);
      const targetX = reduced ? 0 : state.pointer.y * -0.05;
      const k = 1 - Math.exp(-4 * dt);
      rig.current.rotation.y += (targetY - rig.current.rotation.y) * k;
      rig.current.rotation.x += (targetX - rig.current.rotation.x) * k;
      rig.current.updateMatrixWorld();
      // The clip plane is defined in printer space and moved to world space every frame.
      plane
        .set(new THREE.Vector3(0, -1, 0), BED_TOP + height + 0.002)
        .applyMatrix4(rig.current.matrixWorld);
    }

    const k = 1 - Math.exp(-10 * dt);
    if (gantry.current) {
      const targetY = BED_TOP + height + NOZZLE + (printing ? 0 : 0.45);
      gantry.current.position.y += (targetY - gantry.current.position.y) * (printing ? 1 : k);
    }
    if (head.current && bar.current) {
      // Triangle sweep across the logo while printing; park on the left when done.
      const sweep = (clock.current * 1.3) % 2;
      const tri = sweep < 1 ? sweep : 2 - sweep;
      const targetX = printing ? -LOGO_W / 2 + tri * LOGO_W : -2.2;
      const targetZ = printing ? Math.sin(clock.current * 11) * (THICK / 2) : -0.9;
      head.current.position.x += (targetX - head.current.position.x) * (printing ? 0.6 : k);
      bar.current.position.z += (targetZ - bar.current.position.z) * (printing ? 0.6 : k);
    }
    if (spool.current && printing) spool.current.rotation.x -= dt * 1.6;
    if (glow.current)
      glow.current.intensity = printing ? 2.2 + Math.sin(clock.current * 20) * 0.5 : 0;

    if (logoGroup.current) {
      // "Remove the part" just before the loop restarts.
      const left = cycle - t;
      const s = !reduced && left < CLEAR_S ? Math.max(0.0001, left / CLEAR_S) : 1;
      logoGroup.current.scale.setScalar(s);
    }

    const layer = Math.min(LAYERS, Math.floor(p * LAYERS) + (printing ? 1 : 0));
    if (hud.layer.current) hud.layer.current.textContent = String(layer).padStart(3, "0");
    if (hud.pct.current) hud.pct.current.textContent = `${Math.round(p * 100)}%`;
    if (hud.bar.current) hud.bar.current.style.transform = `scaleX(${p})`;
    if (hud.status.current)
      hud.status.current.textContent = printing ? "Imprimiendo logo" : "Pieza lista";

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  const posts: [number, number][] = [
    [-2.75, -1.5],
    [2.75, -1.5],
    [-2.75, 1.5],
    [2.75, 1.5],
  ];

  return (
    <group ref={rig} rotation={[0, -0.36, 0]}>
      {/* Base */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[5.9, 0.3, 3.4]} />
        <meshStandardMaterial color={frame} roughness={0.6} metalness={0.3} />
      </mesh>
      {/* Control screen */}
      <mesh position={[-2.1, 0.17, 1.71]}>
        <boxGeometry args={[0.9, 0.16, 0.02]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.7} />
      </mesh>
      {/* Bed */}
      <mesh position={[0, BED_TOP - 0.04, 0]} receiveShadow>
        <boxGeometry args={[4.9, 0.08, 2.5]} />
        <meshStandardMaterial map={bedTexture} roughness={0.75} metalness={0.2} />
      </mesh>
      {/* Frame */}
      {posts.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 2.05, z]}>
          <boxGeometry args={[0.16, 3.5, 0.16]} />
          <meshStandardMaterial color={frame} roughness={0.45} metalness={0.5} />
        </mesh>
      ))}
      {[-1.5, 1.5].map((z) => (
        <mesh key={z} position={[0, 3.8, z]}>
          <boxGeometry args={[5.66, 0.16, 0.16]} />
          <meshStandardMaterial color={frame} roughness={0.45} metalness={0.5} />
        </mesh>
      ))}
      {[-2.75, 2.75].map((x) => (
        <mesh key={x} position={[x, 3.8, 0]}>
          <boxGeometry args={[0.16, 0.16, 3.16]} />
          <meshStandardMaterial color={frame} roughness={0.45} metalness={0.5} />
        </mesh>
      ))}
      {/* Spool */}
      <group ref={spool} position={[2.95, 2.9, -0.4]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.62, 0.62, 0.22, 40]} />
          <meshStandardMaterial color={accent} roughness={0.4} />
        </mesh>
        {[-0.13, 0.13].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.74, 0.74, 0.04, 40]} />
            <meshStandardMaterial color={frame} roughness={0.5} metalness={0.3} />
          </mesh>
        ))}
        <mesh position={[0.17, 0.4, 0]}>
          <boxGeometry args={[0.03, 0.2, 0.08]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      </group>

      {/* Moving gantry */}
      <group ref={gantry} position={[0, BED_TOP + NOZZLE, 0]}>
        {[-2.75, 2.75].map((x) => (
          <mesh key={x} position={[x, 0.3, 0]}>
            <boxGeometry args={[0.28, 0.2, 3]} />
            <meshStandardMaterial color={metal} roughness={0.3} metalness={0.8} />
          </mesh>
        ))}
        <group ref={bar}>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[5.4, 0.12, 0.14]} />
            <meshStandardMaterial color={metal} roughness={0.3} metalness={0.8} />
          </mesh>
          <group ref={head}>
            <mesh position={[0, 0.34, 0.06]} castShadow>
              <boxGeometry args={[0.56, 0.6, 0.5]} />
              <meshStandardMaterial color={frame} roughness={0.5} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.38, 0.32]}>
              <boxGeometry args={[0.4, 0.34, 0.03]} />
              <meshStandardMaterial color={accent} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.38, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.02, 24]} />
              <meshStandardMaterial color={frame} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.2, 0.14, 0.2]} />
              <meshStandardMaterial color={metal} metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.07, 0.12, 16]} />
              <meshStandardMaterial color="#d8a04a" metalness={0.9} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.075, 0]}>
              <sphereGeometry args={[0.025, 12, 12]} />
              <meshStandardMaterial color="#ffb14a" emissive="#ff7a1a" emissiveIntensity={3} />
            </mesh>
            <pointLight
              ref={glow}
              position={[0, -0.05, 0.15]}
              color="#ffa040"
              distance={1.6}
              intensity={2}
            />
          </group>
        </group>
      </group>

      {/* The print */}
      <group ref={logoGroup} position={[0, BED_TOP, 0]}>
        <Suspense fallback={null}>
          <PrintedLogo dark={dark} plane={plane} />
        </Suspense>
      </group>
    </group>
  );
}

export default function PrinterScene({ dark }: { dark: boolean }) {
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const layer = useRef<HTMLSpanElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const hud = useMemo<Hud>(() => ({ layer, pct, bar, status }), []);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  return (
    <div className="relative h-full w-full" {...(ready ? { "data-scene-ready": "" } : {})}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 3.0, 10.4], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl, camera }) => {
          gl.localClippingEnabled = true;
          camera.lookAt(0, 1.95, 0);
        }}
        aria-label="Impresora 3D imprimiendo el logo de Urabá 3D"
        role="img"
      >
        <ambientLight intensity={dark ? 0.55 : 0.8} />
        <directionalLight position={[4, 8, 6]} intensity={dark ? 1.6 : 1.9} />
        <directionalLight position={[-6, 3, -4]} intensity={0.6} color="#c9f73f" />
        <Environment>
          <Lightformer
            intensity={2}
            position={[0, 6, 2]}
            scale={[10, 10, 1]}
            rotation-x={-Math.PI / 2}
          />
          <Lightformer
            intensity={1.2}
            position={[-6, 2, 2]}
            rotation-y={Math.PI / 2}
            scale={[12, 3, 1]}
          />
          <Lightformer
            intensity={0.8}
            color="#dff7a0"
            position={[6, 2, 3]}
            rotation-y={-Math.PI / 2}
            scale={[12, 3, 1]}
          />
        </Environment>
        <Printer dark={dark} reduced={reduced} hud={hud} onReady={() => setReady(true)} />
        <ContactShadows
          position={[0, 0, 0]}
          opacity={dark ? 0.5 : 0.35}
          scale={14}
          blur={2.4}
          far={5}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-foreground">
            <span className="size-1.5 animate-pulse rounded-full bg-lime-deep dark:bg-lime" />
            <span ref={status}>Calentando</span>
          </div>
          <div className="mt-1">
            Capa <span ref={layer}>000</span>/{LAYERS} · PLA · 0,2 mm
          </div>
        </div>
        <div className="w-28 shrink-0 text-right">
          <span ref={pct} className="text-foreground">
            0%
          </span>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-foreground/15">
            <div
              ref={bar}
              className="h-full origin-left bg-foreground dark:bg-lime"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
