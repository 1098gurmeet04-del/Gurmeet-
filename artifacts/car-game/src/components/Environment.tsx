import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Props {
  speed: number;
}

interface TreeData {
  x: number;
  zOffset: number;
  scale: number;
  trunkColor: string;
  leafColor: string;
}

interface BuildingData {
  x: number;
  zOffset: number;
  width: number;
  height: number;
  depth: number;
  color: string;
}

const POOL_SIZE = 12;
const CYCLE = 200;

export default function Environment({ speed }: Props) {
  const treeGroupRef = useRef<THREE.Group>(null);
  const buildingGroupRef = useRef<THREE.Group>(null);
  const treeZ = useRef(0);
  const buildingZ = useRef(0);

  const trees = useMemo<TreeData[]>(() => {
    const items: TreeData[] = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      items.push({
        x: side * (9 + ((i * 7) % 5)),
        zOffset: (i / POOL_SIZE) * CYCLE,
        scale: 0.7 + (i % 5) * 0.15,
        trunkColor: "#5c3a1e",
        leafColor: i % 3 === 0 ? "#2d6e3a" : i % 3 === 1 ? "#3a8c4a" : "#1e5228",
      });
    }
    return items;
  }, []);

  const buildings = useMemo<BuildingData[]>(() => {
    const items: BuildingData[] = [];
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      items.push({
        x: side * (14 + ((i * 5) % 8)),
        zOffset: (i / 8) * CYCLE,
        width: 3 + (i % 3) * 1.5,
        height: 4 + (i % 6) * 2,
        depth: 3 + (i % 4),
        color: ["#2c3e50", "#34495e", "#1a252f", "#2e4057", "#1e3a5f", "#2d3436"][i % 6],
      });
    }
    return items;
  }, []);

  const treePositions = useRef(trees.map((t) => t.zOffset));
  const buildingPositions = useRef(buildings.map((b) => b.zOffset));

  useFrame((_, delta) => {
    treeZ.current = (treeZ.current + speed * delta) % CYCLE;
    buildingZ.current = (buildingZ.current + speed * delta) % CYCLE;

    for (let i = 0; i < trees.length; i++) {
      treePositions.current[i] = (trees[i].zOffset + treeZ.current) % CYCLE - CYCLE / 2;
    }
    for (let i = 0; i < buildings.length; i++) {
      buildingPositions.current[i] = (buildings[i].zOffset + buildingZ.current) % CYCLE - CYCLE / 2;
    }

    if (treeGroupRef.current) {
      treeGroupRef.current.children.forEach((child, i) => {
        child.position.z = treePositions.current[i];
      });
    }
    if (buildingGroupRef.current) {
      buildingGroupRef.current.children.forEach((child, i) => {
        child.position.z = buildingPositions.current[i];
      });
    }
  });

  return (
    <>
      {/* Trees */}
      <group ref={treeGroupRef}>
        {trees.map((tree, i) => (
          <group key={i} position={[tree.x, 0, tree.zOffset - CYCLE / 2]}>
            <mesh position={[0, 1.0 * tree.scale, 0]} castShadow>
              <cylinderGeometry args={[0.18 * tree.scale, 0.22 * tree.scale, 2 * tree.scale, 8]} />
              <meshStandardMaterial color={tree.trunkColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 2.8 * tree.scale, 0]} castShadow>
              <coneGeometry args={[1.1 * tree.scale, 2.5 * tree.scale, 8]} />
              <meshStandardMaterial color={tree.leafColor} roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.0 * tree.scale, 0]} castShadow>
              <coneGeometry args={[0.85 * tree.scale, 2 * tree.scale, 8]} />
              <meshStandardMaterial color={tree.leafColor} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Buildings */}
      <group ref={buildingGroupRef}>
        {buildings.map((b, i) => (
          <group key={i} position={[b.x, 0, b.zOffset - CYCLE / 2]}>
            <mesh position={[0, b.height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[b.width, b.height, b.depth]} />
              <meshStandardMaterial color={b.color} roughness={0.6} metalness={0.3} />
            </mesh>
            {/* Windows */}
            {Array.from({ length: Math.floor(b.height / 2) }, (_, row) =>
              Array.from({ length: 2 }, (_, col) => (
                <mesh
                  key={`${row}-${col}`}
                  position={[
                    (col - 0.5) * (b.width * 0.35),
                    1.5 + row * 2,
                    b.depth / 2 + 0.05,
                  ]}
                >
                  <boxGeometry args={[0.5, 0.7, 0.05]} />
                  <meshStandardMaterial
                    color="#ffee88"
                    emissive="#ffcc00"
                    emissiveIntensity={Math.random() > 0.3 ? 0.8 : 0}
                  />
                </mesh>
              ))
            )}
          </group>
        ))}
      </group>

      {/* Street lights */}
      <StreetLights speed={speed} />
    </>
  );
}

function StreetLights({ speed }: { speed: number }) {
  const refs = useRef<THREE.Group[]>([]);
  const offs = useRef(Array.from({ length: 8 }, (_, i) => (i / 8) * 80));

  useFrame((_, delta) => {
    for (let i = 0; i < 8; i++) {
      offs.current[i] = (offs.current[i] + speed * delta) % 80;
      const z = offs.current[i] - 40;
      const side = i % 2 === 0 ? 1 : -1;
      if (refs.current[i]) {
        refs.current[i].position.z = z;
        refs.current[i].position.x = side * 6.5;
      }
    }
  });

  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const side = i % 2 === 0 ? 1 : -1;
        return (
          <group
            key={i}
            ref={(el) => { if (el) refs.current[i] = el; }}
            position={[side * 6.5, 0, (i / 8) * 80 - 40]}
          >
            {/* Pole */}
            <mesh position={[0, 2.5, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.1, 5, 8]} />
              <meshStandardMaterial color="#555566" metalness={0.8} roughness={0.3} />
            </mesh>
            {/* Arm */}
            <mesh position={[-side * 0.6, 4.9, 0]} rotation={[0, 0, -side * 0.3]}>
              <cylinderGeometry args={[0.05, 0.05, 1.2, 6]} />
              <meshStandardMaterial color="#555566" metalness={0.8} roughness={0.3} />
            </mesh>
            {/* Light fixture */}
            <mesh position={[-side * 1.1, 4.9, 0]}>
              <boxGeometry args={[0.3, 0.15, 0.4]} />
              <meshStandardMaterial color="#ddeeff" emissive="#aaddff" emissiveIntensity={1.5} />
            </mesh>
            <pointLight
              position={[-side * 1.1, 4.6, 0]}
              intensity={3}
              color="#aaddff"
              distance={12}
            />
          </group>
        );
      })}
    </>
  );
}
