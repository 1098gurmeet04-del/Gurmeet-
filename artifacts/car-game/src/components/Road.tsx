import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Props {
  speed: number;
}

const ROAD_LENGTH = 200;
const ROAD_SEGMENTS = 4;

export default function Road({ speed }: Props) {
  const segmentRefs = useRef<THREE.Mesh[]>([]);
  const dashRefs = useRef<THREE.Mesh[][]>([]);
  const offsets = useRef<number[]>(
    Array.from({ length: ROAD_SEGMENTS }, (_, i) => i * (ROAD_LENGTH / ROAD_SEGMENTS))
  );

  const SEGMENT_LEN = ROAD_LENGTH / ROAD_SEGMENTS;
  const HALF_ROAD = ROAD_LENGTH / 2;

  // Pre-build dashes
  const dashData = useMemo(() => {
    const result: { x: number; zLocal: number }[] = [];
    const dashCount = 10;
    const dashSpacing = SEGMENT_LEN / dashCount;
    for (let d = 0; d < dashCount; d++) {
      result.push({ x: -1.05, zLocal: d * dashSpacing - SEGMENT_LEN / 2 });
      result.push({ x: 1.05, zLocal: d * dashSpacing - SEGMENT_LEN / 2 });
    }
    return result;
  }, [SEGMENT_LEN]);

  useFrame((_, delta) => {
    for (let i = 0; i < ROAD_SEGMENTS; i++) {
      offsets.current[i] = (offsets.current[i] + speed * delta) % ROAD_LENGTH;
      const z = offsets.current[i] - HALF_ROAD;
      if (segmentRefs.current[i]) {
        segmentRefs.current[i].position.z = z;
      }
      if (dashRefs.current[i]) {
        dashRefs.current[i].forEach((mesh) => {
          if (mesh) mesh.position.z = z;
        });
      }
    }
  });

  return (
    <group>
      {Array.from({ length: ROAD_SEGMENTS }, (_, i) => {
        const initZ = i * SEGMENT_LEN - HALF_ROAD;
        offsets.current[i] = i * SEGMENT_LEN;
        return (
          <group key={i}>
            {/* Road surface */}
            <mesh
              ref={(el) => { if (el) segmentRefs.current[i] = el; }}
              position={[0, -0.02, initZ]}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <planeGeometry args={[9.2, SEGMENT_LEN]} />
              <meshStandardMaterial color="#2a2a3a" roughness={0.8} />
            </mesh>

            {/* Lane dashes */}
            {dashData.map((dash, di) => {
              if (!dashRefs.current[i]) dashRefs.current[i] = [];
              return (
                <mesh
                  key={di}
                  ref={(el) => { if (el) dashRefs.current[i][di] = el; }}
                  position={[dash.x, 0.005, initZ + dash.zLocal]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <planeGeometry args={[0.12, 2.0]} />
                  <meshStandardMaterial color="#ffffff" opacity={0.6} transparent />
                </mesh>
              );
            })}
          </group>
        );
      })}

      {/* Road edges */}
      <RoadEdge speed={speed} side={-4.85} />
      <RoadEdge speed={speed} side={4.85} />

      {/* Sidewalks */}
      <Sidewalk speed={speed} x={-6.5} />
      <Sidewalk speed={speed} x={6.5} />

      {/* Ground plane extending past road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[200, 300]} />
        <meshStandardMaterial color="#1a3a1a" roughness={1} />
      </mesh>
    </group>
  );
}

function RoadEdge({ speed, side }: { speed: number; side: number }) {
  const refs = useRef<THREE.Mesh[]>([]);
  const offs = useRef(Array.from({ length: 4 }, (_, i) => i * 50));

  useFrame((_, delta) => {
    for (let i = 0; i < 4; i++) {
      offs.current[i] = (offs.current[i] + speed * delta) % 200;
      const z = offs.current[i] - 100;
      if (refs.current[i]) refs.current[i].position.z = z;
    }
  });

  return (
    <>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) refs.current[i] = el; }}
          position={[side, 0.01, i * 50 - 100]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.25, 50]} />
          <meshStandardMaterial color="#f0f030" opacity={0.85} transparent />
        </mesh>
      ))}
    </>
  );
}

function Sidewalk({ speed, x }: { speed: number; x: number }) {
  const refs = useRef<THREE.Mesh[]>([]);
  const offs = useRef(Array.from({ length: 4 }, (_, i) => i * 50));

  useFrame((_, delta) => {
    for (let i = 0; i < 4; i++) {
      offs.current[i] = (offs.current[i] + speed * delta) % 200;
      const z = offs.current[i] - 100;
      if (refs.current[i]) refs.current[i].position.z = z;
    }
  });

  return (
    <>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) refs.current[i] = el; }}
          position={[x, 0, i * 50 - 100]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[4, 50]} />
          <meshStandardMaterial color="#3a3a4a" roughness={0.9} />
        </mesh>
      ))}
    </>
  );
}
