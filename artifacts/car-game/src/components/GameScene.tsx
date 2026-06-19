import { useRef, useState, useEffect, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import PlayerCar from "./PlayerCar";
import Road from "./Road";
import TrafficCar from "./TrafficCar";
import Environment from "./Environment";
import { GameState } from "../Game";

interface TrafficCarData {
  id: number;
  lane: number;
  z: number;
  speed: number;
  color: string;
  type: number;
}

const LANE_POSITIONS = [-3.2, -1.0, 1.0, 3.2];
const SPAWN_Z = -80;
const DESPAWN_Z = 20;
const ROAD_SCROLL_BASE = 14;
const TRAFFIC_COLORS = ["#e74c3c", "#3498db", "#f39c12", "#9b59b6", "#1abc9c", "#e67e22", "#ecf0f1"];
let nextId = 0;

interface Props {
  gameState: GameState;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}

export default function GameScene({ gameState, onGameOver, onScoreUpdate }: Props) {
  const [, getKeys] = useKeyboardControls();
  const playerRef = useRef<THREE.Group>(null);
  const playerLane = useRef(1); // start in lane index 1 (left-center)
  const playerX = useRef(LANE_POSITIONS[1]);
  const targetX = useRef(LANE_POSITIONS[1]);
  const laneChangeCooldown = useRef(0);
  const scoreRef = useRef(0);
  const timeRef = useRef(0);
  const trafficRef = useRef<TrafficCarData[]>([]);
  const spawnTimer = useRef(0);
  const isPlaying = gameState === "playing";
  const [traffic, setTraffic] = useState<TrafficCarData[]>([]);
  const collided = useRef(false);
  const roadSpeedRef = useRef(ROAD_SCROLL_BASE);

  // Reset on game start
  useEffect(() => {
    if (gameState === "playing") {
      playerLane.current = 1;
      playerX.current = LANE_POSITIONS[1];
      targetX.current = LANE_POSITIONS[1];
      laneChangeCooldown.current = 0;
      scoreRef.current = 0;
      timeRef.current = 0;
      trafficRef.current = [];
      spawnTimer.current = 0;
      collided.current = false;
      roadSpeedRef.current = ROAD_SCROLL_BASE;
      setTraffic([]);
    }
  }, [gameState]);

  const spawnTrafficCar = useCallback(() => {
    const lane = Math.floor(Math.random() * 4);
    // Don't spawn too close to player lane
    if (Math.abs(lane - playerLane.current) === 0 && Math.random() < 0.6) {
      return;
    }
    const speed = roadSpeedRef.current * (0.3 + Math.random() * 0.5);
    const car: TrafficCarData = {
      id: nextId++,
      lane,
      z: SPAWN_Z - Math.random() * 20,
      speed,
      color: TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)],
      type: Math.floor(Math.random() * 3),
    };
    trafficRef.current = [...trafficRef.current, car];
    setTraffic([...trafficRef.current]);
  }, []);

  useFrame((_, delta) => {
    if (!isPlaying || collided.current) return;

    const keys = getKeys();
    timeRef.current += delta;
    roadSpeedRef.current = ROAD_SCROLL_BASE + Math.floor(timeRef.current / 15) * 2;

    // Score increases over time
    scoreRef.current = Math.floor(timeRef.current * 10);
    onScoreUpdate(scoreRef.current);

    // Lane change controls
    laneChangeCooldown.current -= delta;
    if (laneChangeCooldown.current < 0) laneChangeCooldown.current = 0;

    if (keys.left && laneChangeCooldown.current <= 0 && playerLane.current > 0) {
      playerLane.current -= 1;
      targetX.current = LANE_POSITIONS[playerLane.current];
      laneChangeCooldown.current = 0.28;
    }
    if (keys.right && laneChangeCooldown.current <= 0 && playerLane.current < 3) {
      playerLane.current += 1;
      targetX.current = LANE_POSITIONS[playerLane.current];
      laneChangeCooldown.current = 0.28;
    }

    // Smooth lane movement
    playerX.current += (targetX.current - playerX.current) * Math.min(1, delta * 12);
    if (playerRef.current) {
      playerRef.current.position.x = playerX.current;
      // Slight tilt on lane change
      const tiltAmount = (targetX.current - playerX.current) * 0.3;
      playerRef.current.rotation.z = -tiltAmount * 0.15;
    }

    // Spawn traffic
    spawnTimer.current -= delta;
    if (spawnTimer.current <= 0) {
      spawnTrafficCar();
      spawnTimer.current = 0.6 + Math.random() * 0.8;
    }

    // Update traffic positions
    let needsUpdate = false;
    let newTraffic = trafficRef.current.map((car) => {
      const newZ = car.z + (roadSpeedRef.current - car.speed) * delta;
      if (newZ !== car.z) needsUpdate = true;
      return { ...car, z: newZ };
    }).filter((car) => {
      if (car.z > DESPAWN_Z) { needsUpdate = true; return false; }
      return true;
    });

    // Collision detection
    for (const car of newTraffic) {
      const px = playerX.current;
      const cx = LANE_POSITIONS[car.lane];
      const pz = 0;
      const cz = car.z;

      if (Math.abs(px - cx) < 1.5 && Math.abs(pz - cz) < 2.8) {
        collided.current = true;
        onGameOver(scoreRef.current);
        return;
      }
    }

    if (needsUpdate) {
      trafficRef.current = newTraffic;
      setTraffic([...newTraffic]);
    }
  });

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} color="#c8d8ff" />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={120}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        color="#fff5e0"
      />
      <directionalLight position={[-10, 5, -10]} intensity={0.3} color="#4060ff" />

      {/* Fog */}
      <fog attach="fog" args={["#0a0a2a", 60, 120]} />

      {/* Road */}
      <Road speed={isPlaying ? roadSpeedRef.current : 0} />

      {/* Player car */}
      <group ref={playerRef} position={[LANE_POSITIONS[1], 0, 0]}>
        <PlayerCar />
      </group>

      {/* Traffic */}
      {traffic.map((car) => (
        <TrafficCar
          key={car.id}
          x={LANE_POSITIONS[car.lane]}
          z={car.z}
          color={car.color}
          type={car.type}
        />
      ))}

      {/* Environment */}
      <Environment speed={isPlaying ? roadSpeedRef.current : 0} />
    </>
  );
}
