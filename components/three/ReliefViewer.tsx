import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { HeightMap } from "@/lib/relief";

type Props = { map: HeightMap; depth: number; invert: boolean; color: string; spin: boolean };

const LONG_SIDE = 4;
const BASE = 0.18;

function Relief({ map, depth, invert, color }: Omit<Props, "spin">) {
  const { cols, rows, heights } = map;
  const w = cols >= rows ? LONG_SIDE : (LONG_SIDE * cols) / rows;
  const h = cols >= rows ? (LONG_SIDE * rows) / cols : LONG_SIDE;

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(w, h, cols - 1, rows - 1);
    const pos = geo.attributes["position"];
    if (pos) {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const border = x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
          const v = heights[i] ?? 0;
          pos.setZ(i, border ? 0.001 : 0.02 + (invert ? 1 - v : v) * depth);
        }
      }
      pos.needsUpdate = true;
    }
    geo.computeVertexNormals();
    return geo;
  }, [w, h, cols, rows, heights, depth, invert]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group rotation={[-0.32, 0, 0]}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0, -BASE / 2]}>
        <boxGeometry args={[w + 0.24, h + 0.24, BASE]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
    </group>
  );
}

export default function ReliefViewer(props: Props) {
  const [ready, setReady] = useState(false);
  return (
    <div className="h-full w-full" {...(ready ? { "data-scene-ready": "" } : {})}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 7.4], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={() => setReady(true)}
        role="img"
        aria-label="Vista previa 3D de tu foto en relieve"
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[-4, 5, 6]} intensity={2.4} />
        <directionalLight position={[5, -2, 3]} intensity={0.5} />
        <Environment>
          <Lightformer
            intensity={1.6}
            position={[0, 5, 3]}
            scale={[10, 6, 1]}
            rotation-x={-Math.PI / 3}
          />
          <Lightformer
            intensity={0.8}
            position={[-6, 0, 2]}
            rotation-y={Math.PI / 2}
            scale={[8, 4, 1]}
          />
        </Environment>
        <Relief {...props} />
        <ContactShadows position={[0, -2.3, 0]} opacity={0.3} scale={12} blur={2.6} far={5} />
        <OrbitControls
          enablePan={false}
          minDistance={4}
          maxDistance={11}
          autoRotate={props.spin}
          autoRotateSpeed={1.4}
          minPolarAngle={0.4}
          maxPolarAngle={2.4}
        />
      </Canvas>
    </div>
  );
}
