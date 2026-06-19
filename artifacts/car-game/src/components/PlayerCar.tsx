import * as THREE from "three";

export default function PlayerCar() {
  return (
    <group position={[0, 0.45, 0]}>
      {/* Main body */}
      <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
        <boxGeometry args={[1.5, 0.55, 3.2]} />
        <meshStandardMaterial color="#e8f4f8" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Cabin */}
      <mesh castShadow position={[0, 0.7, 0.1]}>
        <boxGeometry args={[1.2, 0.45, 1.8]} />
        <meshStandardMaterial color="#c8ddf0" roughness={0.1} metalness={0.6} />
      </mesh>

      {/* Windshield */}
      <mesh position={[0, 0.72, 1.01]}>
        <boxGeometry args={[1.18, 0.42, 0.05]} />
        <meshStandardMaterial color="#88ccff" roughness={0} metalness={0.1} transparent opacity={0.6} />
      </mesh>

      {/* Rear window */}
      <mesh position={[0, 0.72, -0.79]}>
        <boxGeometry args={[1.18, 0.42, 0.05]} />
        <meshStandardMaterial color="#88ccff" roughness={0} metalness={0.1} transparent opacity={0.5} />
      </mesh>

      {/* Front headlights */}
      <mesh position={[0.5, 0.2, 1.63]}>
        <boxGeometry args={[0.35, 0.18, 0.06]} />
        <meshStandardMaterial color="#ffffaa" emissive="#ffff88" emissiveIntensity={2} />
      </mesh>
      <mesh position={[-0.5, 0.2, 1.63]}>
        <boxGeometry args={[0.35, 0.18, 0.06]} />
        <meshStandardMaterial color="#ffffaa" emissive="#ffff88" emissiveIntensity={2} />
      </mesh>

      {/* Headlight glow */}
      <pointLight position={[0.5, 0.2, 1.8]} intensity={2} color="#ffffc0" distance={8} />
      <pointLight position={[-0.5, 0.2, 1.8]} intensity={2} color="#ffffc0" distance={8} />

      {/* Tail lights */}
      <mesh position={[0.5, 0.2, -1.63]}>
        <boxGeometry args={[0.3, 0.14, 0.06]} />
        <meshStandardMaterial color="#ff2200" emissive="#ff0000" emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[-0.5, 0.2, -1.63]}>
        <boxGeometry args={[0.3, 0.14, 0.06]} />
        <meshStandardMaterial color="#ff2200" emissive="#ff0000" emissiveIntensity={1.5} />
      </mesh>
      <pointLight position={[0, 0.2, -1.9]} intensity={1.5} color="#ff2200" distance={5} />

      {/* Wheels */}
      {[
        [0.78, -0.18, 1.0],
        [-0.78, -0.18, 1.0],
        [0.78, -0.18, -1.0],
        [-0.78, -0.18, -1.0],
      ].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.35, 0.35, 0.28, 16]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.3, 8]} />
            <meshStandardMaterial color="#aaaaaa" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Roof spoiler */}
      <mesh position={[0, 1.05, -0.7]}>
        <boxGeometry args={[1.1, 0.06, 0.4]} />
        <meshStandardMaterial color="#d0e8f5" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Undercarriage / bottom */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[1.3, 0.08, 2.8]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
    </group>
  );
}
