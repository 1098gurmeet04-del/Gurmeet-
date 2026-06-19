import { useRef, useEffect, useState, useCallback } from "react";

type GameState = "start" | "playing" | "gameover";

const ROAD_WIDTH = 420;
const LANE_COUNT = 4;
const LANE_WIDTH = ROAD_WIDTH / LANE_COUNT;
const ROAD_LEFT = (w: number) => (w - ROAD_WIDTH) / 2;
const PLAYER_W = 52;
const PLAYER_H = 90;
const TRAFFIC_W = 52;
const TRAFFIC_H = 88;
const BASE_SPEED = 240;
const COLORS = ["#e74c3c","#3498db","#f39c12","#9b59b6","#1abc9c","#e67e22","#ecf0f1","#e91e63","#00bcd4"];

function getLaneX(canvas: HTMLCanvasElement, lane: number) {
  return ROAD_LEFT(canvas.width) + lane * LANE_WIDTH + LANE_WIDTH / 2;
}

interface TrafficCar {
  id: number;
  lane: number;
  y: number;
  speed: number;
  color: string;
  type: number; // 0=sedan, 1=compact, 2=truck
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

let nextId = 0;

function drawRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function drawPlayerCar(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const w = PLAYER_W;
  const h = PLAYER_H;
  const x = cx - w / 2;
  const y = cy - h / 2;

  // Body shadow
  ctx.save();
  ctx.shadowColor = "rgba(80,160,255,0.4)";
  ctx.shadowBlur = 18;

  // Main body
  ctx.fillStyle = "#c8e8ff";
  drawRoundRect(ctx, x, y + 8, w, h - 16, 10);
  ctx.fill();

  ctx.restore();

  // Car body gradient
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, "#a8d8f8");
  grad.addColorStop(0.5, "#e8f8ff");
  grad.addColorStop(1, "#88c8f0");
  ctx.fillStyle = grad;
  drawRoundRect(ctx, x, y + 8, w, h - 16, 10);
  ctx.fill();

  // Cabin
  ctx.fillStyle = "#6aacdf";
  drawRoundRect(ctx, x + 7, y + 20, w - 14, 38, 7);
  ctx.fill();

  // Windshield
  const windGrad = ctx.createLinearGradient(x, y + 22, x, y + 42);
  windGrad.addColorStop(0, "rgba(180,220,255,0.9)");
  windGrad.addColorStop(1, "rgba(100,180,255,0.5)");
  ctx.fillStyle = windGrad;
  drawRoundRect(ctx, x + 9, y + 22, w - 18, 22, 5);
  ctx.fill();

  // Rear window
  ctx.fillStyle = "rgba(100,180,255,0.55)";
  drawRoundRect(ctx, x + 9, y + 46, w - 18, 14, 4);
  ctx.fill();

  // Headlights
  ctx.fillStyle = "#ffffc0";
  ctx.shadowColor = "#ffff00";
  ctx.shadowBlur = 12;
  ctx.fillRect(x + 6, y + 6, 14, 7);
  ctx.fillRect(x + w - 20, y + 6, 14, 7);
  ctx.shadowBlur = 0;

  // Head light glow
  const hg1 = ctx.createRadialGradient(x + 13, y + 2, 0, x + 13, y + 2, 20);
  hg1.addColorStop(0, "rgba(255,255,180,0.5)");
  hg1.addColorStop(1, "rgba(255,255,180,0)");
  ctx.fillStyle = hg1;
  ctx.fillRect(x - 4, y - 14, 34, 18);

  const hg2 = ctx.createRadialGradient(x + w - 13, y + 2, 0, x + w - 13, y + 2, 20);
  hg2.addColorStop(0, "rgba(255,255,180,0.5)");
  hg2.addColorStop(1, "rgba(255,255,180,0)");
  ctx.fillStyle = hg2;
  ctx.fillRect(x + w - 30, y - 14, 34, 18);

  // Tail lights
  ctx.fillStyle = "#ff2200";
  ctx.shadowColor = "#ff0000";
  ctx.shadowBlur = 10;
  ctx.fillRect(x + 6, y + h - 13, 12, 7);
  ctx.fillRect(x + w - 18, y + h - 13, 12, 7);
  ctx.shadowBlur = 0;

  // Wheels
  ctx.fillStyle = "#111";
  ctx.beginPath(); ctx.ellipse(x + 5, y + 20, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 5, y + 20, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 5, y + h - 20, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 5, y + h - 20, 7, 10, 0, 0, Math.PI * 2); ctx.fill();

  // Hub caps
  ctx.fillStyle = "#aaa";
  ctx.beginPath(); ctx.ellipse(x + 5, y + 20, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 5, y + 20, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 5, y + h - 20, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 5, y + h - 20, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill();

  // Stripe detail
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 8);
  ctx.lineTo(x + 12, y + h - 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w - 12, y + 8);
  ctx.lineTo(x + w - 12, y + h - 8);
  ctx.stroke();
}

function drawTrafficCar(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string, type: number) {
  const w = TRAFFIC_W;
  const h = type === 2 ? 110 : type === 1 ? 72 : TRAFFIC_H;
  const x = cx - w / 2;
  const y = cy - h / 2;

  const bodyGrad = ctx.createLinearGradient(x, y, x + w, y);
  const c = color;
  bodyGrad.addColorStop(0, darken(c, 0.8));
  bodyGrad.addColorStop(0.4, c);
  bodyGrad.addColorStop(1, darken(c, 0.7));
  ctx.fillStyle = bodyGrad;
  drawRoundRect(ctx, x, y + 6, w, h - 12, 9);
  ctx.fill();

  if (type !== 2) {
    ctx.fillStyle = darken(color, 0.6);
    drawRoundRect(ctx, x + 8, y + 16, w - 16, 30, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(100,180,255,0.5)";
    drawRoundRect(ctx, x + 10, y + 18, w - 20, 16, 4);
    ctx.fill();
  }

  // Headlights (at bottom since coming toward player)
  ctx.fillStyle = "#ffffcc";
  ctx.shadowColor = "#ffff88";
  ctx.shadowBlur = 8;
  ctx.fillRect(x + 7, y + h - 11, 12, 6);
  ctx.fillRect(x + w - 19, y + h - 11, 12, 6);
  ctx.shadowBlur = 0;

  // Tail lights (at top)
  ctx.fillStyle = "#ff0000";
  ctx.shadowColor = "#ff0000";
  ctx.shadowBlur = 6;
  ctx.fillRect(x + 7, y + 6, 11, 5);
  ctx.fillRect(x + w - 18, y + 6, 11, 5);
  ctx.shadowBlur = 0;

  // Wheels
  ctx.fillStyle = "#111";
  ctx.beginPath(); ctx.ellipse(x + 5, y + 18, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 5, y + 18, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 5, y + h - 18, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 5, y + h - 18, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
}

function darken(hex: string, factor: number): string {
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);
  if (isNaN(r)) return hex;
  r = Math.round(r * factor);
  g = Math.round(g * factor);
  b = Math.round(b * factor);
  return `rgb(${r},${g},${b})`;
}

export default function CarGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>("start");
  const [uiState, setUiState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const scoreRef = useRef(0);
  const bestRef = useRef(0);

  // Game state refs
  const playerLane = useRef(1);
  const playerX = useRef(0);
  const targetX = useRef(0);
  const traffic = useRef<TrafficCar[]>([]);
  const particles = useRef<Particle[]>([]);
  const roadOffset = useRef(0);
  const spawnTimer = useRef(0);
  const gameTime = useRef(0);
  const speed = useRef(BASE_SPEED);
  const laneCD = useRef(0);
  const keys = useRef({ left: false, right: false });
  const animRef = useRef<number>(0);
  const lastTime = useRef(0);
  const shakeDur = useRef(0);
  const shakeAmt = useRef(0);

  // Sidebar scroll things
  const buildings = useRef<{ x: number; y: number; w: number; h: number; color: string; litWindows: boolean[][] }[]>([]);
  const trees = useRef<{ x: number; y: number; size: number; dark: boolean }[]>([]);
  const sideOffset = useRef(0);
  const SIDE_H = 600;

  const initSidebar = useCallback((cw: number) => {
    const roadL = ROAD_LEFT(cw);
    const bArr: typeof buildings.current = [];
    const tArr: typeof trees.current = [];
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0;
      const bx = side ? roadL - 80 - Math.random() * 40 : roadL + ROAD_WIDTH + 10 + Math.random() * 40;
      const bw = 50 + Math.random() * 40;
      const bh = 80 + Math.random() * 120;
      const cols = ["#1a2535","#1e3045","#152030","#253040","#1c2c42"];
      const col = cols[Math.floor(Math.random() * cols.length)];
      const wRows = Math.floor(bh / 20);
      const wCols = Math.floor(bw / 18);
      const litWindows = Array.from({ length: wRows }, () =>
        Array.from({ length: wCols }, () => Math.random() > 0.35)
      );
      bArr.push({ x: bx, y: (i / 10) * SIDE_H - SIDE_H / 2, w: bw, h: bh, color: col, litWindows });

      tArr.push({
        x: side ? roadL - 15 - Math.random() * 20 : roadL + ROAD_WIDTH + 5 + Math.random() * 20,
        y: (i / 10) * SIDE_H - SIDE_H / 2 + 60,
        size: 14 + Math.random() * 10,
        dark: Math.random() > 0.5,
      });
    }
    buildings.current = bArr;
    trees.current = tArr;
  }, []);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playerLane.current = 1;
    playerX.current = getLaneX(canvas, 1);
    targetX.current = getLaneX(canvas, 1);
    traffic.current = [];
    particles.current = [];
    roadOffset.current = 0;
    spawnTimer.current = 0;
    gameTime.current = 0;
    speed.current = BASE_SPEED;
    laneCD.current = 0;
    scoreRef.current = 0;
    shakeDur.current = 0;
    shakeAmt.current = 0;
    setScore(0);
  }, []);

  const spawnExplosion = useCallback((x: number, y: number) => {
    const colors = ["#ff6600", "#ff3300", "#ffcc00", "#ff9900", "#ffffff", "#aaaaaa"];
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = 80 + Math.random() * 200;
      particles.current.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: 0.6 + Math.random() * 0.6,
        maxLife: 0.6 + Math.random() * 0.6,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 6,
      });
    }
  }, []);

  const draw = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const w = canvas.width;
    const h = canvas.height;
    const roadL = ROAD_LEFT(w);
    const isPlaying = stateRef.current === "playing";

    // Sky/background
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, "#050818");
    sky.addColorStop(1, "#0a1428");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 60; i++) {
      const sx = ((i * 137 + 7) % w);
      const sy = ((i * 89 + 11) % (h * 0.45));
      const ss = 0.5 + (i % 3) * 0.5;
      ctx.beginPath();
      ctx.arc(sx, sy, ss, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sidewalk
    ctx.fillStyle = "#1e1e2e";
    ctx.fillRect(0, 0, roadL, h);
    ctx.fillRect(roadL + ROAD_WIDTH, 0, w - roadL - ROAD_WIDTH, h);

    // Buildings & trees on sides
    const so = sideOffset.current % SIDE_H;
    for (const b of buildings.current) {
      const by = ((b.y + so + SIDE_H) % SIDE_H) - SIDE_H / 3;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x - b.w / 2, by, b.w, b.h);
      // Windows
      const wCols = b.litWindows[0]?.length ?? 0;
      b.litWindows.forEach((row, ri) =>
        row.forEach((lit, ci) => {
          if (!lit) return;
          ctx.fillStyle = `rgba(255, ${200 + Math.random() * 55}, 80, ${0.7 + Math.random() * 0.3})`;
          ctx.fillRect(b.x - b.w / 2 + 6 + ci * 14, by + 8 + ri * 18, 8, 10);
        })
      );
      // Building top edge
      ctx.strokeStyle = "rgba(80,120,200,0.3)";
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x - b.w / 2, by, b.w, b.h);
    }

    for (const t of trees.current) {
      const ty = ((t.y + so + SIDE_H) % SIDE_H) - SIDE_H / 3;
      // Trunk
      ctx.fillStyle = "#3a2010";
      ctx.fillRect(t.x - 3, ty, 6, t.size * 1.2);
      // Leaves
      ctx.fillStyle = t.dark ? "#1a4020" : "#2a6030";
      ctx.beginPath();
      ctx.arc(t.x, ty - t.size * 0.3, t.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t.dark ? "#254030" : "#3a8040";
      ctx.beginPath();
      ctx.arc(t.x - 4, ty + t.size * 0.1, t.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Road surface
    const roadGrad = ctx.createLinearGradient(roadL, 0, roadL + ROAD_WIDTH, 0);
    roadGrad.addColorStop(0, "#1c1c28");
    roadGrad.addColorStop(0.5, "#222234");
    roadGrad.addColorStop(1, "#1c1c28");
    ctx.fillStyle = roadGrad;
    ctx.fillRect(roadL, 0, ROAD_WIDTH, h);

    // Road edge lines
    ctx.strokeStyle = "#e8d000";
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(roadL + 2, 0); ctx.lineTo(roadL + 2, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(roadL + ROAD_WIDTH - 2, 0); ctx.lineTo(roadL + ROAD_WIDTH - 2, h); ctx.stroke();

    // Lane dashes
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([40, 30]);
    ctx.lineDashOffset = -roadOffset.current;
    for (let l = 1; l < LANE_COUNT; l++) {
      const lx = roadL + l * LANE_WIDTH;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Road glow
    const roadGlow = ctx.createLinearGradient(roadL, 0, roadL + ROAD_WIDTH, 0);
    roadGlow.addColorStop(0, "rgba(60,80,180,0.08)");
    roadGlow.addColorStop(0.5, "rgba(60,80,180,0)");
    roadGlow.addColorStop(1, "rgba(60,80,180,0.08)");
    ctx.fillStyle = roadGlow;
    ctx.fillRect(roadL, 0, ROAD_WIDTH, h);

    // Traffic cars
    for (const car of traffic.current) {
      drawTrafficCar(ctx, car.x, car.y, car.color, car.type);
    }

    // Player car
    const playerY = h * 0.75;
    if (stateRef.current !== "start") {
      drawPlayerCar(ctx, playerX.current, playerY);
    }

    // Particles
    for (const p of particles.current) {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Score HUD
    if (stateRef.current === "playing") {
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      drawRoundRect(ctx, 16, 16, 160, 64, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      drawRoundRect(ctx, 16, 16, 160, 64, 12);
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "11px monospace";
      ctx.fillText("SCORE", 30, 36);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px monospace";
      ctx.fillText(scoreRef.current.toString().padStart(6, "0"), 30, 68);
    }

  }, []);

  const loop = useCallback((ts: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dt = Math.min((ts - lastTime.current) / 1000, 0.05);
    lastTime.current = ts;

    const w = canvas.width;
    const h = canvas.height;
    const playerY = h * 0.75;

    if (stateRef.current === "playing") {
      gameTime.current += dt;
      speed.current = BASE_SPEED + Math.floor(gameTime.current / 12) * 30;
      scoreRef.current = Math.floor(gameTime.current * 12);

      // Road scrolling
      roadOffset.current += speed.current * dt;
      sideOffset.current += speed.current * dt * 0.8;

      // Lane change
      laneCD.current = Math.max(0, laneCD.current - dt);
      if (keys.current.left && laneCD.current <= 0 && playerLane.current > 0) {
        playerLane.current -= 1;
        targetX.current = getLaneX(canvas, playerLane.current);
        laneCD.current = 0.22;
      }
      if (keys.current.right && laneCD.current <= 0 && playerLane.current < LANE_COUNT - 1) {
        playerLane.current += 1;
        targetX.current = getLaneX(canvas, playerLane.current);
        laneCD.current = 0.22;
      }

      // Smooth movement
      playerX.current += (targetX.current - playerX.current) * Math.min(1, dt * 14);

      // Spawn traffic
      spawnTimer.current -= dt;
      if (spawnTimer.current <= 0) {
        const lane = Math.floor(Math.random() * LANE_COUNT);
        const spd = speed.current * (0.2 + Math.random() * 0.45);
        traffic.current.push({
          id: nextId++,
          lane,
          y: -80,
          speed: spd,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          type: Math.floor(Math.random() * 3),
        });
        spawnTimer.current = 0.5 + Math.random() * 0.8;
      }

      // Update & cull traffic
      traffic.current = traffic.current
        .map((c) => ({ ...c, y: c.y + (speed.current - c.speed) * dt, x: getLaneX(canvas, c.lane) }))
        .filter((c) => c.y < h + 120);

      // Collision
      for (const car of traffic.current) {
        const th = car.type === 2 ? 110 : car.type === 1 ? 72 : TRAFFIC_H;
        if (
          Math.abs(playerX.current - car.x) < (PLAYER_W + TRAFFIC_W) / 2 - 8 &&
          Math.abs(playerY - car.y) < (PLAYER_H + th) / 2 - 12
        ) {
          spawnExplosion(playerX.current, playerY);
          stateRef.current = "gameover";
          shakeDur.current = 0.6;
          shakeAmt.current = 14;
          const finalScore = scoreRef.current;
          if (finalScore > bestRef.current) bestRef.current = finalScore;
          setScore(finalScore);
          setBestScore(bestRef.current);
          setUiState("gameover");
          break;
        }
      }

      // Update particles
      particles.current = particles.current
        .map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, vy: p.vy + 200 * dt, life: p.life - dt }))
        .filter((p) => p.life > 0);

      setScore(scoreRef.current);

      // Camera shake
      shakeDur.current = Math.max(0, shakeDur.current - dt);
      shakeAmt.current = shakeDur.current > 0 ? shakeAmt.current * 0.95 : 0;
    }

    ctx.save();
    if (shakeAmt.current > 1) {
      ctx.translate(
        (Math.random() - 0.5) * shakeAmt.current,
        (Math.random() - 0.5) * shakeAmt.current
      );
    }
    draw(ctx, canvas);
    ctx.restore();

    animRef.current = requestAnimationFrame(loop);
  }, [draw, spawnExplosion]);

  // Setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      playerX.current = getLaneX(canvas, playerLane.current);
      targetX.current = playerX.current;
      initSidebar(canvas.width);
    };
    resize();
    window.addEventListener("resize", resize);

    const onKey = (e: KeyboardEvent) => {
      if (e.type === "keydown") {
        if (e.code === "ArrowLeft" || e.code === "KeyA") keys.current.left = true;
        if (e.code === "ArrowRight" || e.code === "KeyD") keys.current.right = true;
      } else {
        if (e.code === "ArrowLeft" || e.code === "KeyA") keys.current.left = false;
        if (e.code === "ArrowRight" || e.code === "KeyD") keys.current.right = false;
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    lastTime.current = performance.now();
    animRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      cancelAnimationFrame(animRef.current);
    };
  }, [loop, initSidebar]);

  const handleStart = useCallback(() => {
    resetGame();
    stateRef.current = "playing";
    setUiState("playing");
  }, [resetGame]);

  const handleRestart = useCallback(() => {
    resetGame();
    stateRef.current = "playing";
    setUiState("playing");
  }, [resetGame]);

  // Mobile touch controls
  const touchStart = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(dx) > 30) {
      if (dx < 0 && keys.current.left === false) {
        keys.current.left = true;
        setTimeout(() => { keys.current.left = false; }, 80);
      } else if (dx > 0 && keys.current.right === false) {
        keys.current.right = true;
        setTimeout(() => { keys.current.right = false; }, 80);
      }
    }
    touchStart.current = null;
  };

  return (
    <div
      style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#050818", position: "relative" }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <canvas ref={canvasRef} style={{ display: "block" }} />

      {/* Start Screen */}
      {uiState === "start" && (
        <div style={overlayStyle}>
          <div style={cardStyle}>
            <div style={{ color: "#4af", fontSize: "13px", letterSpacing: "0.3em", textTransform: "uppercase", marginBottom: "8px" }}>
              Night Drive
            </div>
            <h1 style={{ fontSize: "clamp(48px,9vw,80px)", fontWeight: 900, color: "#fff", margin: "0 0 10px", lineHeight: 1, textShadow: "0 0 40px rgba(80,160,255,0.7)", letterSpacing: "-0.02em" }}>
              CAR GAME
            </h1>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px", marginBottom: "32px", lineHeight: 1.7 }}>
              Dodge traffic on an endless night highway.<br />Switch lanes to survive as long as you can.
            </p>
            {bestRef.current > 0 && (
              <div style={{ color: "rgba(255,220,80,0.9)", fontSize: "14px", marginBottom: "20px" }}>
                Best: <strong style={{ fontFamily: "monospace", fontSize: "18px" }}>{bestRef.current.toString().padStart(6, "0")}</strong>
              </div>
            )}
            <button onClick={handleStart} style={btnStyle("#3a8cff", "#7b4fff")}>
              START GAME
            </button>
            <div style={{ marginTop: "32px", display: "flex", gap: "24px", justifyContent: "center", flexWrap: "wrap" }}>
              {[["← / A", "Move Left"], ["→ / D", "Move Right"], ["Swipe", "Mobile"]].map(([k, d]) => (
                <div key={k} style={{ textAlign: "center" }}>
                  <div style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", padding: "5px 12px", color: "#fff", fontSize: "14px", fontFamily: "monospace", marginBottom: "4px" }}>{k}</div>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px" }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {uiState === "gameover" && (
        <div style={overlayStyle}>
          <div style={cardStyle}>
            <div style={{ fontSize: "clamp(36px,7vw,60px)", fontWeight: 900, color: "#ff4444", textShadow: "0 0 40px rgba(255,60,60,0.5)", letterSpacing: "0.02em", marginBottom: "6px" }}>
              GAME OVER
            </div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", marginBottom: "28px" }}>You crashed!</div>
            <div style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "14px", padding: "20px 28px", marginBottom: "28px" }}>
              <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "4px" }}>Your Score</div>
              <div style={{ color: "#fff", fontSize: "44px", fontWeight: 800, fontFamily: "monospace" }}>{score.toString().padStart(6, "0")}</div>
              {score >= bestRef.current && score > 0 && (
                <div style={{ color: "#ffd700", fontSize: "13px", fontWeight: 700, marginTop: "8px", letterSpacing: "0.1em" }}>NEW BEST!</div>
              )}
              {score < bestRef.current && (
                <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "12px", marginTop: "6px" }}>
                  Best: <span style={{ fontFamily: "monospace" }}>{bestRef.current.toString().padStart(6, "0")}</span>
                </div>
              )}
            </div>
            <button onClick={handleRestart} style={btnStyle("#ff4466", "#cc2244")}>
              PLAY AGAIN
            </button>
          </div>
        </div>
      )}

      {/* Mobile buttons */}
      {uiState === "playing" && (
        <div style={{ position: "absolute", bottom: "32px", left: 0, right: 0, display: "flex", justifyContent: "center", gap: "40px", pointerEvents: "auto" }}>
          <button
            onTouchStart={() => { keys.current.left = true; }}
            onTouchEnd={() => { keys.current.left = false; }}
            onMouseDown={() => { keys.current.left = true; }}
            onMouseUp={() => { keys.current.left = false; }}
            style={mobileBtn}
          >
            ←
          </button>
          <button
            onTouchStart={() => { keys.current.right = true; }}
            onTouchEnd={() => { keys.current.right = false; }}
            onMouseDown={() => { keys.current.right = true; }}
            onMouseUp={() => { keys.current.right = false; }}
            style={mobileBtn}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "rgba(5,8,24,0.85)",
  backdropFilter: "blur(8px)",
  zIndex: 10,
};

const cardStyle: React.CSSProperties = {
  textAlign: "center",
  maxWidth: "440px",
  padding: "0 24px",
  animation: "fadeUp 0.4s ease",
};

function btnStyle(c1: string, c2: string): React.CSSProperties {
  return {
    background: `linear-gradient(135deg, ${c1}, ${c2})`,
    color: "#fff",
    border: "none",
    borderRadius: "14px",
    padding: "16px 52px",
    fontSize: "18px",
    fontWeight: 700,
    cursor: "pointer",
    letterSpacing: "0.05em",
    boxShadow: `0 8px 32px ${c1}55`,
  };
}

const mobileBtn: React.CSSProperties = {
  width: "70px",
  height: "70px",
  borderRadius: "50%",
  background: "rgba(255,255,255,0.12)",
  border: "2px solid rgba(255,255,255,0.25)",
  color: "#fff",
  fontSize: "28px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  userSelect: "none",
  WebkitUserSelect: "none",
};
