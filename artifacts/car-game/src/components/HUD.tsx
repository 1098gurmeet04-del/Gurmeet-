interface Props {
  score: number;
}

export default function HUD({ score }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        padding: "20px 28px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      <div
        style={{
          background: "rgba(0,0,0,0.55)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "12px",
          padding: "12px 24px",
          backdropFilter: "blur(8px)",
        }}
      >
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "2px" }}>
          Score
        </div>
        <div style={{ color: "#ffffff", fontSize: "32px", fontWeight: "800", fontFamily: "monospace", letterSpacing: "0.05em" }}>
          {score.toString().padStart(6, "0")}
        </div>
      </div>

      <div
        style={{
          background: "rgba(0,0,0,0.55)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "12px",
          padding: "10px 18px",
          backdropFilter: "blur(8px)",
          textAlign: "center",
        }}
      >
        <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "11px", letterSpacing: "0.1em" }}>
          Controls
        </div>
        <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "12px", marginTop: "4px" }}>
          ← → or A D to switch lanes
        </div>
      </div>
    </div>
  );
}
