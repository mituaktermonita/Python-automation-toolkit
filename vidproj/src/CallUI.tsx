import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

const ACCENT = "#2DD4BF";
const LINES = [
  { s: 0.4, who: "caller", t: "Hi — do you have the linen shirt in medium?" },
  { s: 3.0, who: "agent", t: "We do. Ivory and sand, medium is in stock." },
  { s: 6.0, who: "caller", t: "Sand. Can you deliver to Dhanmondi tomorrow?" },
  { s: 9.0, who: "agent", t: "Yes — before 6 pm. Shall I place the order?" },
  { s: 12.0, who: "caller", t: "Please do." },
  { s: 14.2, who: "agent", t: "Order 4417 confirmed. Anything else?" },
];

export const CallUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 22, stiffness: 120 } });
  const bars = Array.from({ length: 44 }, (_, i) => {
    const base = Math.abs(Math.sin((frame / 7) + i * 0.55));
    const active = Math.abs(Math.sin(i * 1.7)) > 0.25;
    return active ? 10 + base * 46 : 6 + base * 8;
  });

  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 0%, #16202a 0%, #06090c 70%)", fontFamily: "Inter, system-ui, sans-serif" }}>
      {/* phone */}
      <div style={{
        position: "absolute", left: 620, top: 90 + (1 - enter) * 90, width: 680, height: 900,
        borderRadius: 54, background: "#0d141a", border: "1px solid rgba(255,255,255,.10)",
        boxShadow: "0 60px 160px rgba(0,0,0,.75)", opacity: enter,
      }}>
        <div style={{ padding: "34px 40px 20px" }}>
          <div style={{ color: ACCENT, fontSize: 20, letterSpacing: 4, fontWeight: 600 }}>AI CALLING AGENT</div>
          <div style={{ color: "#eef2f6", fontSize: 46, fontWeight: 700, marginTop: 14 }}>+880 17•• ••• •••</div>
          <div style={{ color: "#8b98a5", fontSize: 24, marginTop: 6 }}>
            {t < 1.2 ? "ringing…" : t < 21 ? `00:${String(Math.min(59, Math.floor(t))).padStart(2, "0")}` : "call ended"}
          </div>
        </div>
        {/* waveform */}
        <div style={{ display: "flex", alignItems: "center", gap: 5, height: 80, padding: "0 40px" }}>
          {bars.map((h, i) => (
            <div key={i} style={{ width: 8, height: h, borderRadius: 4,
              background: i % 3 === 0 ? ACCENT : "rgba(45,212,191,.35)" }} />
          ))}
        </div>
        {/* transcript */}
        <div style={{ padding: "10px 40px" }}>
          {LINES.map((l, i) => {
            const k = interpolate(t, [l.s, l.s + 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            if (k <= 0) return null;
            const mine = l.who === "agent";
            return (
              <div key={i} style={{
                marginTop: 14, marginLeft: mine ? 40 : 0, marginRight: mine ? 0 : 40,
                background: mine ? "rgba(45,212,191,.14)" : "rgba(255,255,255,.06)",
                border: mine ? "1px solid rgba(45,212,191,.35)" : "1px solid rgba(255,255,255,.08)",
                borderRadius: 18, padding: "16px 20px", color: "#e8eef4", fontSize: 23, lineHeight: 1.35,
                opacity: k, transform: `translateY(${(1 - k) * 12}px)`,
              }}>
                <span style={{ color: mine ? ACCENT : "#8b98a5", fontSize: 15, letterSpacing: 2, display: "block", marginBottom: 6 }}>
                  {mine ? "AGENT" : "CALLER"}
                </span>
                {l.t}
              </div>
            );
          })}
        </div>
      </div>
      {/* side label */}
      <div style={{ position: "absolute", left: 120, top: 250, width: 420 }}>
        <div style={{ color: ACCENT, fontSize: 22, letterSpacing: 6 }}>LIVE CALL</div>
        <div style={{ color: "#eef2f6", fontSize: 62, fontWeight: 800, lineHeight: 1.1, marginTop: 20 }}>
          Answered in<br />1.2 seconds.
        </div>
        <div style={{ color: "#8b98a5", fontSize: 26, lineHeight: 1.5, marginTop: 26 }}>
          Booked, confirmed and paid — while the shop was closed.
        </div>
      </div>
    </AbsoluteFill>
  );
};
