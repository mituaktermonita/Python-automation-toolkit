import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

const ACCENT = "#25D366";
type M = { at: number; from: "them" | "me"; text: string; tick?: boolean };
const MSGS: M[] = [
  { at: 0.6, from: "them", text: "Hi! Is the sand linen shirt still available?" },
  { at: 2.6, from: "me", text: "Yes — medium and large are in stock.", tick: true },
  { at: 4.6, from: "them", text: "Great. How much with delivery to Dhanmondi?" },
  { at: 6.4, from: "me", text: "৳1,850 including delivery. Cash on delivery works.", tick: true },
  { at: 8.4, from: "them", text: "Perfect, I'll take the large." },
  { at: 10.2, from: "me", text: "Booked. Order #4417 — arriving tomorrow before 6 pm.", tick: true },
  { at: 12.4, from: "them", text: "That was fast. Thank you!" },
  { at: 14.0, from: "me", text: "Anytime. Tracking link will be sent in the morning.", tick: true },
];

const Bubble: React.FC<{ m: M; k: number }> = ({ m, k }) => {
  const mine = m.from === "me";
  return (
    <div style={{
      display: "flex", justifyContent: mine ? "flex-end" : "flex-start",
      opacity: k, transform: `translateY(${(1 - k) * 14}px) scale(${0.96 + 0.04 * k})`,
      marginBottom: 14,
    }}>
      <div style={{
        maxWidth: 430, background: mine ? "#075E54" : "#1f2c34",
        color: "#e9edef", padding: "14px 18px", borderRadius: 16,
        borderTopRightRadius: mine ? 4 : 16, borderTopLeftRadius: mine ? 16 : 4,
        fontSize: 24, lineHeight: 1.35, fontFamily: "system-ui, sans-serif",
        boxShadow: "0 4px 14px rgba(0,0,0,.35)",
      }}>
        {m.text}
        <div style={{ fontSize: 15, color: mine ? "#9fd9c9" : "#8696a0", textAlign: "right", marginTop: 6 }}>
          {`0${Math.floor(m.at / 60) + 10}:${String(Math.floor(m.at) + 12).padStart(2, "0")}`}{mine ? "  ✓✓" : ""}
        </div>
      </div>
    </div>
  );
};

export const ChatDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 130 } });
  const typing = MSGS.map((m, i) => ({ m, next: MSGS[i + 1] })).some(
    ({ m, next }) => next && next.from === "me" && t > m.at + 0.35 && t < next.at
  );

  return (
    <AbsoluteFill style={{ background: "radial-gradient(100% 80% at 20% 0%, #12352b 0%, #05080a 65%)" }}>
      {/* left copy */}
      <div style={{ position: "absolute", left: 120, top: 300, width: 470 }}>
        <div style={{ color: ACCENT, fontSize: 20, letterSpacing: 6, fontFamily: "system-ui" }}>AI SALES AGENT</div>
        <div style={{ color: "#f2f6f5", fontSize: 58, fontWeight: 800, lineHeight: 1.12, marginTop: 20, fontFamily: "system-ui" }}>
          Every message<br />answered in<br />under 5 seconds.
        </div>
        <div style={{ color: "#93a5a0", fontSize: 24, lineHeight: 1.5, marginTop: 24, fontFamily: "system-ui" }}>
          At 2 am. On a Sunday. In your customer's language.
        </div>
      </div>
      {/* phone */}
      <div style={{
        position: "absolute", right: 150, top: 80 + (1 - enter) * 70, width: 620, height: 920,
        borderRadius: 46, background: "#0b141a", border: "1px solid rgba(255,255,255,.08)",
        boxShadow: "0 50px 140px rgba(0,0,0,.8)", overflow: "hidden", opacity: enter,
      }}>
        <div style={{ background: "#1f2c34", padding: "22px 26px", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: "#2a3942", display: "flex",
            alignItems: "center", justifyContent: "center", color: ACCENT, fontSize: 24, fontWeight: 700 }}>M</div>
          <div>
            <div style={{ color: "#e9edef", fontSize: 26, fontWeight: 600, fontFamily: "system-ui" }}>Mitu Akter</div>
            <div style={{ color: typing ? ACCENT : "#8696a0", fontSize: 18, fontFamily: "system-ui" }}>
              {typing ? "typing…" : "online"}
            </div>
          </div>
        </div>
        <div style={{ padding: "24px 22px" }}>
          {MSGS.map((m, i) => {
            const k = interpolate(t, [m.at, m.at + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            if (k <= 0) return null;
            return <Bubble key={i} m={m} k={k} />;
          })}
          {typing && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <div style={{ background: "#1f2c34", padding: "12px 18px", borderRadius: 16, color: "#8696a0", fontSize: 20 }}>
                typing•••
              </div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
