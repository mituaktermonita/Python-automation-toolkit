import React from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile, Loop } from "remotion";

const RED = "#F04438";
const GREEN = "#25D366";
const CARD = "#0f1519";
const LINE = "rgba(255,255,255,.08)";

type M = { at: number; from: "them" | "me"; text: string; delay?: string };

// LEFT — one customer, hours of silence per reply, then gone
const STALE: M[] = [
  { at: 0.6, from: "them", text: "Hi, is the large size available?" },
  { at: 2.6, from: "me", text: "Yes, we have large.", delay: "replied after 2h 40m" },
  { at: 6.4, from: "them", text: "And delivery to Dhanmondi?" },
  { at: 8.4, from: "me", text: "Next day, ৳1,850.", delay: "replied after 1h 12m" },
  { at: 12.0, from: "them", text: "Ok. Can you gift wrap?" },
  { at: 14.0, from: "me", text: "Yes, free.", delay: "replied after 30m" },
  { at: 17.6, from: "them", text: "I already ordered from another shop." },
];

// RIGHT — three customers, each converted to a confirmed order
type Th = { name: string; sub: string; at: number; order: string; lines: M[] };
const LIVE: Th[] = [
  { name: "Reza", sub: "large · sand", at: 0.8, order: "ORDER #4417",
    lines: [
      { at: 0.8, from: "them", text: "Large, sand — still there?" },
      { at: 1.5, from: "me", text: "Yes. Tomorrow before 6 pm." },
      { at: 2.4, from: "me", text: "Paid. Order #4417 confirmed." },
    ] },
  { name: "Tania", sub: "gift wrap", at: 8.4, order: "ORDER #4418",
    lines: [
      { at: 8.4, from: "them", text: "Can you gift wrap it?" },
      { at: 9.1, from: "me", text: "Free, with a handwritten note." },
      { at: 10.0, from: "me", text: "Order #4418 confirmed." },
    ] },
  { name: "Imran", sub: "bulk · 12 pcs", at: 16.4, order: "ORDER #4419",
    lines: [
      { at: 16.4, from: "them", text: "Price for twelve pieces?" },
      { at: 17.1, from: "me", text: "৳19,800 delivered — 10% off." },
      { at: 18.0, from: "me", text: "Order #4419 confirmed." },
    ] },
];

const Bubble: React.FC<{ m: M; t: number }> = ({ m, t }) => {
  const k = interpolate(t, [m.at, m.at + 0.32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (k <= 0) return null;
  const mine = m.from === "me";
  return (
    <div style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start",
      opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
      <div style={{ maxWidth: 286, background: mine ? "#0b3b33" : "#182028", color: "#e8eef2",
        padding: "8px 11px", borderRadius: 11, borderTopRightRadius: mine ? 3 : 11,
        borderTopLeftRadius: mine ? 11 : 3, fontSize: 14, lineHeight: 1.34,
        fontFamily: "Inter, system-ui, sans-serif", marginBottom: 6 }}>
        {m.text}
        {m.delay && (
          <div style={{ marginTop: 5, color: RED, fontSize: 11, letterSpacing: 0.5 }}>⏱ {m.delay}</div>
        )}
      </div>
    </div>
  );
};

export const DualPane: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = spring({ frame, fps, config: { damping: 22, stiffness: 110 } });
  const staleSeen = 4 + t * 0.6;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% -10%, #101a1f 0%, #05080a 70%)", fontFamily: "Inter, system-ui, sans-serif" }}>
      <Loop durationInFrames={30 * 30}>
        <Audio src={staticFile("audio/music.mp3")} volume={0.16} />
      </Loop>

      <div style={{ position: "absolute", top: 44, width: "100%", textAlign: "center" }}>
        <div style={{ color: "#7f8f97", fontSize: 18, letterSpacing: 7 }}>ONE NIGHT · FOUR CUSTOMERS</div>
        <div style={{ color: "#f3f7f9", fontSize: 44, fontWeight: 800, marginTop: 8 }}>
          Four messages. Three orders. One lost.
        </div>
      </div>

      {/* LEFT */}
      <div style={{ position: "absolute", left: 84, top: 196, width: 800, height: 790, background: CARD,
        borderRadius: 24, border: `1px solid rgba(240,68,56,.25)`, opacity: enter, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ color: RED, fontSize: 16, letterSpacing: 5 }}>NO AGENT · 4 HOURS</div>
          <div style={{ color: "#6f7f87", fontSize: 15 }}>seen {staleSeen.toFixed(1)}h ago</div>
        </div>
        <div style={{ marginTop: 14 }}>{STALE.map((m, i) => <Bubble key={i} m={m} t={t} />)}</div>
        {t > 18.6 && (
          <div style={{ position: "absolute", bottom: 22, left: 24, right: 24, borderTop: `1px solid ${LINE}`,
            paddingTop: 14, color: RED, fontSize: 18 }}>
            Customer bought from someone else. Lost for good.
          </div>
        )}
      </div>

      {/* RIGHT */}
      <div style={{ position: "absolute", right: 84, top: 196, width: 940, height: 790, background: CARD,
        borderRadius: 24, border: "1px solid rgba(37,211,102,.28)", opacity: enter, padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ color: GREEN, fontSize: 16, letterSpacing: 5 }}>WITH AI SALES AGENT</div>
          <div style={{ color: "#6f7f87", fontSize: 15 }}>avg reply 4 s</div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {LIVE.map((th, i) => {
            const done = t >= th.lines[th.lines.length - 1].at + 0.25;
            const active = t >= th.at && !done;
            return (
              <div key={i} style={{ flex: 1, background: active ? "#121b21" : "#0c1216", borderRadius: 16,
                border: `1px solid ${active ? "rgba(37,211,102,.4)" : LINE}`, padding: 12, minHeight: 680,
                display: "flex", flexDirection: "column" }}>
                <div style={{ color: "#cfdae0", fontSize: 15, fontWeight: 600 }}>{th.name}</div>
                <div style={{ color: "#63737c", fontSize: 12, marginBottom: 10 }}>{th.sub}</div>
                <div style={{ flex: 1 }}>{th.lines.map((m, j) => <Bubble key={j} m={m} t={t} />)}</div>
                {done && (
                  <div style={{ background: "rgba(37,211,102,.14)", border: "1px solid rgba(37,211,102,.45)",
                    color: GREEN, fontSize: 12, letterSpacing: 1.2, borderRadius: 8, padding: "7px 6px",
                    textAlign: "center", fontWeight: 700 }}>{th.order}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Sequence from={Math.round(0.8 * fps)} durationInFrames={8}><Audio src={staticFile("audio/notify.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(1.5 * fps)} durationInFrames={10}><Audio src={staticFile("audio/typing.wav")} volume={0.22} /></Sequence>
      <Sequence from={Math.round(2.6 * fps)} durationInFrames={8}><Audio src={staticFile("audio/notify.wav")} volume={0.25} /></Sequence>
      <Sequence from={Math.round(8.4 * fps)} durationInFrames={8}><Audio src={staticFile("audio/notify.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(16.4 * fps)} durationInFrames={8}><Audio src={staticFile("audio/notify.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(27.5 * fps)} durationInFrames={24}><Audio src={staticFile("audio/whoosh.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
