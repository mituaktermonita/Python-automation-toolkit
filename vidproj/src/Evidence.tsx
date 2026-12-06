import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

const ACCENT = "#2DD4BF";

export type EvidenceProps = {
  shot: string; url: string; date: string;
  rect: { x: number; y: number; w: number; h: number };
  vw: number; vh: number; quote: string; emphasis: string;
};

export const Evidence: React.FC<EvidenceProps> = ({ shot, url, date, rect, vw, vh, quote, emphasis }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const FRAME_W = 1680, FRAME_H = 940, TOP = 70, LEFT = 120;   // browser window geometry
  const s = FRAME_W / vw;                                       // css px -> screen px

  // slow push-in towards the highlighted sentence: zoom 1.00 -> 1.10, drifting up
  const zoom = interpolate(frame, [0, 210], [1.0, 1.10], { extrapolateRight: "clamp" });
  const driftY = interpolate(frame, [0, 210], [0, -18], { extrapolateRight: "clamp" });

  const chrome = spring({ frame, fps, config: { damping: 26, stiffness: 120 } });
  const box = spring({ frame: frame - 18, fps, config: { damping: 200, mass: 0.5 } });
  const breathe = 0.5 + 0.5 * Math.sin(frame / 13);
  const card = spring({ frame: frame - 34, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 0%, #121a22 0%, #07090c 65%)" }}>
      <div style={{ position: "absolute", left: LEFT, top: TOP + (1 - chrome) * -50, width: FRAME_W, height: FRAME_H,
        borderRadius: 16, overflow: "hidden", opacity: chrome,
        
        transform: `scale(${0.97 + chrome * 0.03})` }}>
        <div style={{ height: 58, background: "#161b22", display: "flex", alignItems: "center", gap: 12, padding: "0 20px" }}>
          {["#ff5f56","#ffbd2e","#27c93f"].map(c => <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}
          <div style={{ flex: 1, marginLeft: 10, height: 32, borderRadius: 16, background: "#0d1117",
            display: "flex", alignItems: "center", padding: "0 14px", color: "#7d8590", fontFamily: "monospace", fontSize: 16 }}>
            🔒 {url}
          </div>
          <div style={{ color: "#7d8590", fontFamily: "monospace", fontSize: 14 }}>{date}</div>
        </div>
        <div style={{ position: "relative", height: FRAME_H - 58, overflow: "hidden", background: "#fff" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom}) translateY(${driftY}px)`, transformOrigin: "45% 45%" }}>
            <Img src={staticFile("evidence3_small.jpg")} style={{ width: "100%", display: "block",  }} />
            <div style={{
              position: "absolute", left: rect.x * s, top: rect.y * s, height: rect.h * s,
              width: rect.w * s * box, borderRadius: 8,
              background: `rgba(45,212,191,${0.14 * breathe + 0.07})`,
              border: `2px solid rgba(45,212,191,${0.5 + 0.35 * breathe})`,
              
            }} />
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", left: LEFT, bottom: 34 + (1 - card) * 70, width: 1420, opacity: card,
        transform: `translateY(${(1 - card) * 30}px)`, background: "rgba(11,15,20,.94)",
        borderLeft: `5px solid ${ACCENT}`, padding: "22px 30px", borderRadius: 8,  }}>
        <div style={{ color: ACCENT, fontFamily: "monospace", fontSize: 18, letterSpacing: 4, marginBottom: 8 }}>PRIMARY SOURCE</div>
        <div style={{ color: "#eef2f6", fontFamily: "Georgia, serif", fontSize: 34, lineHeight: 1.3 }}>
          {quote.split(emphasis)[0]}
          <span style={{ color: ACCENT, borderBottom: `2px solid ${ACCENT}`, paddingBottom: 2 }}>{emphasis}</span>
          {quote.split(emphasis)[1]}
        </div>
      </div>
    </AbsoluteFill>
  );
};
