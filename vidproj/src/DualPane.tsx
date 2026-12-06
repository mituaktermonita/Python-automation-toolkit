import React from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile } from "remotion";

const RED = "#F04438";
const GREEN = "#25D366";
const CARD = "#0f1519";
const LINE = "rgba(255,255,255,.08)";

type Msg = { at: number; from: "them" | "me"; text: string };
type Thread = { name: string; msgs: Msg[]; badge?: string };

// LEFT: one customer, ignored for hours
const STALE: Thread = {
  name: "Nusrat · order enquiry",
  msgs: [
    { at: 0.4, from: "them", text: "Hi, is the large size available?" },
    { at: 1.6, from: "them", text: "Hello?" },
    { at: 3.0, from: "them", text: "I need it by Friday…" },
  ],
};

// RIGHT: three customers, answered instantly
const LIVE: Thread[] = [
  { name: "Reza · large, sand", badge: "ORDER #4417",
    msgs: [
      { at: 0.8, from: "them", text: "Large, sand — still there?" },
      { at: 1.6, from: "me", text: "Yes. Delivered tomorrow before 6 pm." },
      { at: 2.4, from: "me", text: "Booked. Order #4417 confirmed." },
    ] },
  { name: "Tania · gift wrap", badge: "CONVERTED",
    msgs: [
      { at: 6.2, from: "them", text: "Can you gift wrap it?" },
      { at: 7.0, from: "me", text: "Yes — free, with a handwritten note." },
      { at: 7.8, from: "me", text: "Order #4418 placed." },
    ] },
  { name: "Imran · bulk 12", badge: "QUOTE SENT",
    msgs: [
      { at: 12.0, from: "them", text: "Price for twelve pieces?" },
      { at: 12.8, from: "me", text: "৳19,800 with delivery — 10% off." },
    ] },
];

const Bubble: React.FC<{ m: Msg; t: number }> = ({ m, t }) => {
  const k = interpolate(t, [m.at, m.at + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (k <= 0) return null;
  const mine = m.from === "me";
  return (
    <div style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start",
      opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
      <div style={{ maxWidth: 300, background: mine ? "#0b3b33" : "#182028", color: "#e8eef2",
        padding: "9px 12px", borderRadius: 12, borderTopRightRadius: mine ? 3 : 12,
        borderTopLeftRadius: mine ? 12 : 3, fontSize: 15, lineHeight: 1.35,
        fontFamily: "Inter, system-ui, sans-serif", marginBottom: 8 }}>
        {m.text}
      </div>
    </div>
  );
};

export const DualPane: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = spring({ frame, fps, config: { damping: 22, stiffness: 110 } });
  const leftAge = Math.min(4, 0.4 + t * 0.35);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% -10%, #101a1f 0%, #05080a 70%)", fontFamily: "Inter, system-ui, sans-serif" }}>
      {/* headline */}
      <div style={{ position: "absolute", top: 56, width: "100%", textAlign: "center" }}>
        <div style={{ color: "#7f8f97", fontSize: 19, letterSpacing: 7 }}>SAME NIGHT · THREE CUSTOMERS</div>
        <div style={{ color: "#f3f7f9", fontSize: 46, fontWeight: 800, marginTop: 10 }}>
          Answered, or ignored.
        </div>
      </div>

      {/* LEFT panel */}
      <div style={{ position: "absolute", left: 92, top: 214, width: 780, height: 760, background: CARD,
        borderRadius: 26, border: `1px solid ${LINE}`, opacity: enter, padding: 26 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "#f04438", fontSize: 17, letterSpacing: 5 }}>NO AGENT</div>
          <div style={{ color: "#6f7f87", fontSize: 16 }}>seen {leftAge.toFixed(1)}h ago</div>
        </div>
        <div style={{ color: "#e8eef2", fontSize: 24, fontWeight: 600, marginTop: 14 }}>{STALE.name}</div>
        <div style={{ marginTop: 18 }}>{STALE.msgs.map((m, i) => <Bubble key={i} m={m} t={t} />)}</div>
        <div style={{ position: "absolute", bottom: 28, left: 26, right: 26, color: RED, fontSize: 20,
          borderTop: `1px solid ${LINE}`, paddingTop: 18 }}>
          No reply. Customer bought elsewhere.
        </div>
      </div>

      {/* RIGHT panel */}
      <div style={{ position: "absolute", right: 92, top: 214, width: 900, height: 760, background: CARD,
        borderRadius: 26, border: "1px solid rgba(37,211,102,.25)", opacity: enter, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ color: GREEN, fontSize: 17, letterSpacing: 5 }}>WITH AI SALES AGENT</div>
          <div style={{ color: "#6f7f87", fontSize: 16 }}>0 missed</div>
        </div>
        <div style={{ display: "flex", gap: 18 }}>
          {LIVE.map((th, i) => {
            const active = t >= th.msgs[0].at && (i === LIVE.length - 1 || t < LIVE[i + 1].msgs[0].at);
            const done = th.badge && t >= th.msgs[th.msgs.length - 1].at + 0.3;
            return (
              <div key={i} style={{ flex: 1, background: active ? "#121b21" : "#0c1216", borderRadius: 18,
                border: `1px solid ${active ? "rgba(37,211,102,.35)" : LINE}`, padding: 14, minHeight: 620 }}>
                <div style={{ color: "#cfdae0", fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{th.name.split(" · ")[0]}</div>
                <div style={{ color: "#63737c", fontSize: 12, marginBottom: 10 }}>{th.name.split(" · ")[1]}</div>
                <div>{th.msgs.map((m, j) => <Bubble key={j} m={m} t={t} />)}</div>
                {done && (
                  <div style={{ marginTop: 10, background: "rgba(37,211,102,.12)", border: "1px solid rgba(37,211,102,.35)",
                    color: GREEN, fontSize: 12, letterSpacing: 1, borderRadius: 8, padding: "6px 8px", textAlign: "center" }}>
                    {th.badge}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* sfx */}
      <Sequence from={Math.round(0.8 * fps)} durationInFrames={8}><Audio src={staticFile("audio/notify.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(1.6 * fps)} durationInFrames={10}><Audio src={staticFile("audio/typing.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(6.2 * fps)} durationInFrames={8}><Audio src={staticFile("audio/notify.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(12 * fps)} durationInFrames={8}><Audio src={staticFile("audio/notify.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(17 * fps)} durationInFrames={30}><Audio src={staticFile("audio/whoosh.wav")} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
