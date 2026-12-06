import React from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile, Loop, Easing } from "remotion";

const C = {
  canvas: "#090B0E", surface: "#11151C", hair: "rgba(255,255,255,0.10)",
  them: "#1E2532", ai: "#0F2E28", aiBorder: "#22695A", mint: "#34D399",
  coral: "#F87171", coralBg: "#2A1519", white: "#F8FAFC", meta: "#CBD5E1",
};
const EZ = Easing.bezier(0.22, 1, 0.36, 1);
const HEAD = "Inter, system-ui, sans-serif";
const MONO = "JetBrains Mono, ui-monospace, monospace";

type Ev = { at: number; kind: "them" | "ai" | "pill" | "card" | "stamp"; text: string; sub?: string };

const LEFT: Ev[] = [
  { at: 0.6, kind: "them", text: "Hi, do you have the Olive Field Jacket in Large?", sub: "Liam · 11:04 PM" },
  { at: 4.0, kind: "stamp", text: "01:44 AM · 2h 40m later" },
  { at: 4.6, kind: "ai", text: "Yes, Large is in stock." },
  { at: 6.4, kind: "them", text: "Great, how fast is shipping to Austin, TX?" },
  { at: 9.0, kind: "stamp", text: "02:56 AM · 1h 12m later" },
  { at: 9.6, kind: "ai", text: "Next-day express is $12." },
  { at: 22.0, kind: "them", text: "Never mind, already ordered from another store." },
];

const RIGHT: Ev[] = [
  { at: 0.9, kind: "them", text: "Hey! Is the Sand Merino Knit in Large still available?", sub: "Maya · new thread" },
  { at: 2.0, kind: "pill", text: "Checking live Shopify inventory… 3 left" },
  { at: 3.2, kind: "ai", text: "Hi Maya! Yes — Large in Sand is available (3 left) at $136 + $12 next-day shipping. Want me to lock one in? Share your shipping address and payment method." },
  { at: 6.2, kind: "them", text: "742 Evergreen Ave, Brooklyn, NY 11201. Apple Pay works!" },
  { at: 7.2, kind: "pill", text: "Verifying address & charging Apple Pay…" },
  { at: 10.0, kind: "card", text: "Order #4417 confirmed · $148.00", sub: "Arrives tomorrow before 6 PM" },
];

const FEED = [
  { at: 13.4, name: "Sophia", ask: "“Can you gift wrap + add a handwritten note?”", do: "Gift box + note added · checkout", res: "Order #4418 Confirmed · $175.00", in: "4.1s" },
  { at: 18.2, name: "Marcus", ask: "“Best price for 12 team hoodies to Chicago?”", do: "15% bulk tier applied · freight calculated", res: "Order #4419 Confirmed · $840.00", in: "3.6s" },
];

const useIn = (t: number, at: number, dur = 0.4) =>
  interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EZ });

const Pill: React.FC<{ ev: Ev; t: number }> = ({ ev, t }) => {
  const k = useIn(t, ev.at, 0.3);
  const fade = interpolate(t, [ev.at + 1.2, ev.at + 1.6], [1, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (k <= 0) return null;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, margin: "6px 0 10px",
      background: "rgba(52,211,153,.12)", border: "1px solid rgba(52,211,153,.45)", borderRadius: 999,
      padding: "8px 16px", opacity: k * fade, transform: `translateY(${(1 - k) * 6}px)` }}>
      <span style={{ color: C.mint, fontSize: 20 }}>⚡</span>
      <span style={{ color: "#9FF0D2", fontSize: 22, fontFamily: HEAD, letterSpacing: 0.2 }}>{ev.text}</span>
    </div>
  );
};

const Bubble: React.FC<{ ev: Ev; t: number; big?: boolean }> = ({ ev, t, big }) => {
  const k = useIn(t, ev.at);
  if (k <= 0) return null;
  const ai = ev.kind === "ai";
  return (
    <div style={{ display: "flex", justifyContent: ai ? "flex-end" : "flex-start", opacity: k,
      transform: `translateY(${(1 - k) * 8}px)` }}>
      <div style={{ maxWidth: big ? 620 : 560, background: ai ? C.ai : C.them,
        border: `1px solid ${ai ? C.aiBorder : C.hair}`, borderRadius: 16,
        borderTopRightRadius: ai ? 4 : 16, borderTopLeftRadius: ai ? 16 : 4,
        padding: "14px 18px", marginBottom: 12 }}>
        {ev.sub && <div style={{ color: C.meta, fontSize: 17, marginBottom: 6, fontFamily: HEAD }}>{ev.sub}</div>}
        <div style={{ color: C.white, fontSize: big ? 28 : 26, lineHeight: 1.45, fontFamily: HEAD }}>{ev.text}</div>
      </div>
    </div>
  );
};

const OrderCard: React.FC<{ ev: Ev; t: number }> = ({ ev, t }) => {
  const k = useIn(t, ev.at, 0.45);
  if (k <= 0) return null;
  return (
    <div style={{ marginTop: 4, background: "rgba(52,211,153,.10)", border: `1px solid ${C.mint}`,
      borderRadius: 14, padding: "14px 18px", opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
      <div style={{ color: C.mint, fontSize: 27, fontWeight: 800, fontFamily: MONO }}>✓ {ev.text}</div>
      <div style={{ color: C.meta, fontSize: 21, marginTop: 6, fontFamily: HEAD }}>{ev.sub}</div>
    </div>
  );
};

export const DualPane: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = spring({ frame, fps, config: { damping: 24, stiffness: 110 } });

  const revenue = interpolate(t, [10.2, 10.8, 14.9, 15.5, 20.0, 20.6], [0, 148, 148, 323, 323, 1163],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const finale = interpolate(t, [26.6, 27.2], [0, 1], { extrapolateRight: "clamp" });
  const lost = interpolate(t, [22.6, 23.1], [0, 1], { extrapolateRight: "clamp" });
  const snooze = 4 + (t / 30) * 20;

  const sfx: [number, string, number][] = [
    [0.6, "notify", 0.6], [0.9, "notify", 0.6], [2.0, "typing", 0.5], [3.2, "send", 0.7],
    [6.2, "notify", 0.6], [7.2, "typing", 0.5], [10.0, "chime", 0.95], [13.4, "notify", 0.55],
    [15.1, "chime", 0.95], [18.2, "notify", 0.55], [19.9, "chime", 1.0], [22.0, "notify", 0.5],
    [22.8, "thud", 0.7], [26.6, "whoosh", 0.55],
  ];
  const DUCK = sfx.map(([at]) => at);

  return (
    <AbsoluteFill style={{ background: C.canvas, fontFamily: HEAD }}>
      <Loop durationInFrames={30 * 30}>
        <Audio src={staticFile("audio/music.mp3")} volume={(f) => {
          const sec = f / fps;
          const base = 0.115;                       // -24 dB-ish bed, locked flat
          const near = DUCK.some((d) => Math.abs(sec - d) < 0.55);
          const ducked = near ? 0.045 : base;       // auto-duck under every SFX
          const fade = interpolate(sec, [29, 30], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return ducked * fade;
        }} />
      </Loop>
      {sfx.map(([at, f, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)} durationInFrames={20}>
          <Audio src={staticFile(`audio/${f}.wav`)} volume={v} />
        </Sequence>
      ))}

      {/* header */}
      <div style={{ position: "absolute", top: 34, left: 80, right: 80 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ color: C.mint, border: `1px solid ${C.mint}`, borderRadius: 6, padding: "4px 10px",
            fontSize: 14, letterSpacing: 3, fontWeight: 700 }}>LIVE DEMO</div>
          <div style={{ color: C.meta, fontSize: 18, letterSpacing: 2 }}>ONE NIGHT · FOUR CUSTOMERS</div>
        </div>
        <div style={{ color: C.white, fontSize: 46, fontWeight: 800, marginTop: 12, letterSpacing: -0.5 }}>
          4 messages. 3 closed orders. 1 lost forever.
        </div>
      </div>

      {/* LEFT — manual inbox */}
      <div style={{ position: "absolute", left: 80, top: 190, width: 760, height: 760, background: C.surface,
        border: `1px solid ${t > 22.6 ? `rgba(248,113,113,${0.25 + 0.35 * Math.abs(Math.sin(Math.min(t,26.6) * 4))})` : C.hair}`, borderRadius: 22, padding: 26, opacity: enter }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 11, height: 11, borderRadius: 6, background: "#5B6670" }} />
            <div style={{ color: C.coral, fontSize: 19, letterSpacing: 3, fontWeight: 700 }}>MANUAL INBOX · NO AGENT</div>
          </div>
          <div style={{ color: C.meta, fontSize: 18, fontFamily: MONO }}>offline · {snooze.toFixed(0)}h delay</div>
        </div>
        <div style={{ height: 1, background: C.hair, margin: "16px 0 18px" }} />
        {LEFT.map((ev, i) =>
          ev.kind === "stamp" ? (
            <div key={i} style={{ textAlign: "center", margin: "14px 0", opacity: useIn(t, ev.at, 0.35) }}>
              <span style={{ background: C.coralBg, border: `1px solid rgba(248,113,113,.45)`, color: C.coral,
                borderRadius: 999, padding: "6px 14px", fontSize: 16, fontFamily: MONO }}>{ev.text}</span>
            </div>
          ) : <Bubble key={i} ev={ev} t={t} />
        )}
        {lost > 0 && (
          <div style={{ position: "absolute", left: 26, right: 26, bottom: 24, background: C.coralBg,
            border: `1px solid rgba(248,113,113,.5)`, borderRadius: 12, padding: "14px 18px", opacity: lost,
            display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: C.coral, fontSize: 22, fontWeight: 700 }}>1 customer lost</span>
            <span style={{ color: C.coral, fontSize: 24, fontFamily: MONO, fontWeight: 700 }}>−$148.00</span>
          </div>
        )}
      </div>

      {/* RIGHT — AI agent */}
      <div style={{ position: "absolute", right: 80, top: 190, width: 980, height: 760, background: C.surface,
        border: `1px solid rgba(52,211,153,${0.30 + 0.45 * Math.abs(Math.sin(Math.min(t,26.6) * 2.2)) * (t > 10 ? 1 : 0.2)})`, borderRadius: 22, padding: 26, opacity: enter, boxShadow: t > 10 ? `0 0 34px rgba(52,211,153,${0.10 + 0.08 * Math.abs(Math.sin(Math.min(t,26.6)*2.2))})` : "none" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 11, height: 11, borderRadius: 6, background: C.mint,
              boxShadow: `0 0 ${8 + 6 * Math.abs(Math.sin(Math.min(t, 26.6) * 3))}px ${C.mint}` }} />
            <div style={{ color: C.mint, fontSize: 19, letterSpacing: 3, fontWeight: 700 }}>AI SALES AGENT · LIVE</div>
          </div>
          <div style={{ display: "flex", gap: 26, alignItems: "baseline" }}>
            <span style={{ color: C.meta, fontSize: 18, fontFamily: MONO }}>avg reply 3.8s</span>
            <span style={{ color: C.mint, fontSize: 30, fontFamily: MONO, fontWeight: 800 }}>
              ${revenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
        <div style={{ height: 1, background: C.hair, margin: "16px 0 16px" }} />

        <div style={{ marginBottom: 4 }}>
          <div style={{ color: C.meta, fontSize: 19 }}>Main thread · Maya</div>
        </div>
        <div style={{ height: 400, overflow: "hidden" }}>
          <div style={{ transform: `translateY(-${interpolate(t, [6.0, 6.6, 9.8, 10.4], [0, 150, 150, 270], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EZ })}px)`, transition: "none" }}>
          {RIGHT.map((ev, i) =>
            ev.kind === "pill" ? <div key={i}><Pill ev={ev} t={t} /></div>
              : ev.kind === "card" ? <OrderCard key={i} ev={ev} t={t} />
                : <Bubble key={i} ev={ev} t={t} big />
          )}
          </div>
        </div>

        {/* live feed */}
        <div style={{ marginTop: 8 }}>
          <div style={{ color: C.meta, fontSize: 18, letterSpacing: 2, marginBottom: 10 }}>LIVE CONCURRENT ORDERS</div>
          {FEED.map((f, i) => {
            const k = useIn(t, f.at, 0.4);
            const done = t >= f.at + 1.7;
            if (k <= 0) return null;
            return (
              <div key={i} style={{ background: "#0C1116", border: `1px solid ${done ? "rgba(52,211,153,.5)" : C.hair}`,
                borderRadius: 14, padding: "14px 18px", marginBottom: 12, opacity: k,
                transform: `translateY(${(1 - k) * 12}px)` }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: C.white, fontSize: 22, fontWeight: 700 }}>{f.name}</span>
                  <span style={{ color: C.meta, fontSize: 18, fontFamily: MONO }}>{done ? f.in : "typing…"}</span>
                </div>
                <div style={{ color: C.meta, fontSize: 21, marginTop: 4 }}>{f.ask}</div>
                <div style={{ color: "#9FF0D2", fontSize: 20, marginTop: 6 }}>⚡ {f.do}</div>
                {done && (
                  <div style={{ color: C.mint, fontSize: 23, fontFamily: MONO, fontWeight: 700, marginTop: 8 }}>
                    ✓ {f.res}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* finale scoreboard */}
      {finale > 0 && (
        <div style={{ position: "absolute", left: 80, right: 80, bottom: 28, background: "rgba(9,11,14,.92)",
          border: `1px solid ${C.hair}`, borderRadius: 16, padding: "18px 26px", opacity: finale,
          display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: C.coral, fontSize: 26, fontFamily: MONO, fontWeight: 800 }}>−$148.00 lost</span>
          <span style={{ color: C.meta, fontSize: 20 }}>vs</span>
          <span style={{ color: C.mint, fontSize: 26, fontFamily: MONO, fontWeight: 800 }}>+$1,163.00 closed</span>
          <span style={{ color: C.white, fontSize: 20 }}>3.8s average reply · zero missed</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
