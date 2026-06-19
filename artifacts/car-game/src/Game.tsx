import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import { useState, useCallback } from "react";
import GameScene from "./components/GameScene";
import HUD from "./components/HUD";
import StartScreen from "./components/StartScreen";
import GameOverScreen from "./components/GameOverScreen";

export type GameState = "start" | "playing" | "gameover";

const keyMap = [
  { name: "forward", keys: ["ArrowUp", "KeyW"] },
  { name: "back", keys: ["ArrowDown", "KeyS"] },
  { name: "left", keys: ["ArrowLeft", "KeyA"] },
  { name: "right", keys: ["ArrowRight", "KeyD"] },
];

export default function Game() {
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  const handleStart = useCallback(() => {
    setScore(0);
    setGameState("playing");
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    setBestScore((prev) => Math.max(prev, finalScore));
    setScore(finalScore);
    setGameState("gameover");
  }, []);

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a1a", position: "relative", overflow: "hidden" }}>
      <KeyboardControls map={keyMap}>
        <Canvas
          shadows
          camera={{ position: [0, 12, 16], fov: 55 }}
          style={{ width: "100%", height: "100%" }}
        >
          <GameScene
            gameState={gameState}
            onGameOver={handleGameOver}
            onScoreUpdate={setScore}
          />
        </Canvas>
        {gameState === "playing" && <HUD score={score} />}
      </KeyboardControls>
      {gameState === "start" && <StartScreen onStart={handleStart} bestScore={bestScore} />}
      {gameState === "gameover" && (
        <GameOverScreen score={score} bestScore={bestScore} onRestart={handleStart} />
      )}
    </div>
  );
}
