interface Props {
  score: number;
  bestScore: number;
  onRestart: () => void;
}

export default function GameOverScreen({ score, bestScore, onRestart }: Props) {
  const isNewBest = score === bestScore && score > 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(8, 3, 18, 0.88)",
        backdropFilter: "blur(8px)",
        zIndex: 20,
        animation: "fadeIn 0.4s ease",
      }}
    >
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
      `}</style>

      <div style={{ textAlign: "center", maxWidth: "380px", padding: "0 24px" }}>
        <div
          style={{
            fontSize: "clamp(40px, 8vw, 64px)",
            fontWeight: "900",
            color: "#ff4444",
            textShadow: "0 0 40px rgba(255,60,60,0.5)",
            letterSpacing: "0.02em",
            marginBottom: "6px",
          }}
        >
          GAME OVER
        </div>
        <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px", marginBottom: "36px" }}>
          You crashed!
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "16px",
            padding: "24px 32px",
            marginBottom: "32px",
          }}
        >
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "6px" }}>
            Your Score
          </div>
          <div style={{ color: "#fff", fontSize: "48px", fontWeight: "800", fontFamily: "monospace" }}>
            {score.toString().padStart(6, "0")}
          </div>

          {isNewBest && (
            <div
              style={{
                marginTop: "10px",
                color: "#ffd700",
                fontSize: "14px",
                fontWeight: "700",
                animation: "pulse 1.2s infinite",
                letterSpacing: "0.1em",
              }}
            >
              NEW BEST
            </div>
          )}

          {!isNewBest && bestScore > 0 && (
            <div style={{ marginTop: "10px", color: "rgba(255,255,255,0.35)", fontSize: "13px" }}>
              Best: <span style={{ fontFamily: "monospace" }}>{bestScore.toString().padStart(6, "0")}</span>
            </div>
          )}
        </div>

        <button
          onClick={onRestart}
          style={{
            background: "linear-gradient(135deg, #ff4466, #cc2244)",
            color: "#fff",
            border: "none",
            borderRadius: "14px",
            padding: "16px 52px",
            fontSize: "18px",
            fontWeight: "700",
            cursor: "pointer",
            letterSpacing: "0.05em",
            boxShadow: "0 8px 32px rgba(255, 60, 80, 0.35)",
            transition: "transform 0.15s, box-shadow 0.15s",
            marginBottom: "14px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.05)";
            e.currentTarget.style.boxShadow = "0 12px 40px rgba(255, 60, 80, 0.55)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(255, 60, 80, 0.35)";
          }}
        >
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
}
