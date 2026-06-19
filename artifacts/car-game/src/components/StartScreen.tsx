interface Props {
  onStart: () => void;
  bestScore: number;
}

export default function StartScreen({ onStart, bestScore }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(5, 5, 20, 0.82)",
        backdropFilter: "blur(6px)",
        zIndex: 20,
      }}
    >
      <div style={{ textAlign: "center", maxWidth: "420px", padding: "0 24px" }}>
        <div style={{ fontSize: "16px", letterSpacing: "0.3em", color: "#4af", textTransform: "uppercase", marginBottom: "10px" }}>
          Night Drive
        </div>
        <h1
          style={{
            fontSize: "clamp(52px, 10vw, 84px)",
            fontWeight: "900",
            color: "#fff",
            margin: "0 0 8px",
            lineHeight: 1,
            textShadow: "0 0 40px rgba(80,160,255,0.6)",
            letterSpacing: "-0.02em",
          }}
        >
          CAR GAME
        </h1>
        <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "15px", marginBottom: "36px", lineHeight: 1.6 }}>
          Dodge traffic on an endless night highway. Use arrow keys or WASD to switch lanes.
        </p>

        {bestScore > 0 && (
          <div style={{ marginBottom: "24px", color: "rgba(255,220,80,0.9)", fontSize: "14px" }}>
            Best Score: <strong style={{ fontSize: "18px", fontFamily: "monospace" }}>{bestScore.toString().padStart(6, "0")}</strong>
          </div>
        )}

        <button
          onClick={onStart}
          style={{
            background: "linear-gradient(135deg, #3a8cff, #7b4fff)",
            color: "#fff",
            border: "none",
            borderRadius: "14px",
            padding: "18px 56px",
            fontSize: "20px",
            fontWeight: "700",
            cursor: "pointer",
            letterSpacing: "0.05em",
            boxShadow: "0 8px 32px rgba(80, 120, 255, 0.4)",
            transition: "transform 0.15s, box-shadow 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.05)";
            e.currentTarget.style.boxShadow = "0 12px 40px rgba(80, 120, 255, 0.6)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(80, 120, 255, 0.4)";
          }}
        >
          START GAME
        </button>

        <div style={{ marginTop: "40px", display: "flex", gap: "32px", justifyContent: "center" }}>
          {[
            { key: "← →", desc: "Switch Lanes" },
            { key: "A D", desc: "Also Works" },
          ].map(({ key, desc }) => (
            <div key={key} style={{ textAlign: "center" }}>
              <div
                style={{
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  color: "#fff",
                  fontSize: "15px",
                  fontFamily: "monospace",
                  marginBottom: "6px",
                }}
              >
                {key}
              </div>
              <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "12px" }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
