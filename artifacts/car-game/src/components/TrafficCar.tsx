interface Props {
  x: number;
  z: number;
  color: string;
  type: number;
}

export default function TrafficCar({ x, z, color, type }: Props) {
  const bodyH = type === 2 ? 0.65 : 0.52;
  const bodyL = type === 2 ? 4.2 : type === 1 ? 2.8 : 3.5;
  const bodyW = 1.5;
  const cabinL = type === 2 ? 0.8 : 1.6;
  const cabinH = type === 2 ? 0.3 : 0.42;

  return (
    <group position={[x, 0.42, z]}>
      {/* Body */}
      <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[bodyW, bodyH, bodyL]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Cabin */}
      {type !== 2 && (
        <mesh castShadow position={[0, bodyH / 2 + cabinH / 2 + 0.08, type === 1 ? 0.1 : 0.2]}>
          <boxGeometry args={[1.22, cabinH, cabinL]} />
          <meshStandardMaterial color={color} roughness={0.3} metalness={0.4} />
        </mesh>
      )}

      {/* Headlights */}
      <mesh position={[0.42, 0.15, bodyL / 2 + 0.04]}>
        <boxGeometry args={[0.3, 0.15, 0.05]} />
        <meshStandardMaterial color="#ffffee" emissive="#ffff88" emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[-0.42, 0.15, bodyL / 2 + 0.04]}>
        <boxGeometry args={[0.3, 0.15, 0.05]} />
        <meshStandardMaterial color="#ffffee" emissive="#ffff88" emissiveIntensity={1.5} />
      </mesh>

      {/* Tail lights */}
      <mesh position={[0.42, 0.15, -bodyL / 2 - 0.04]}>
        <boxGeometry args={[0.28, 0.12, 0.05]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-0.42, 0.15, -bodyL / 2 - 0.04]}>
        <boxGeometry args={[0.28, 0.12, 0.05]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={1} />
      </mesh>

      {/* Wheels */}
      {([
        [0.8, -0.2, bodyL * 0.3],
        [-0.8, -0.2, bodyL * 0.3],
        [0.8, -0.2, -bodyL * 0.3],
        [-0.8, -0.2, -bodyL * 0.3],
      ] as [number, number, number][]).map((pos, i) => (
        <mesh key={i} position={pos} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.33, 0.33, 0.26, 14]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
