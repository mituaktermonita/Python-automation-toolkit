import React from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile, Loop, Easing } from "remotion";

const C = { canvas:"#090B0E", surface:"#11151C", hair:"rgba(255,255,255,0.10)", them:"#1E2532",
  ai:"#0F2E28", aiBorder:"#22695A", mint:"#34D399", coral:"#F87171", white:"#F8FAFC", meta:"#CBD5E1" };
const HEAD="Inter, system-ui, sans-serif", MONO="JetBrains Mono, ui-monospace, monospace";
const EZ=Easing.bezier(0.22,1,0.36,1);
const k=(t:number,at:number,d=0.4)=>interpolate(t,[at,at+d],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:EZ});

type Line={at:number;who:"caller"|"agent";text:string};
const SCRIPT:Line[]=[
  {at:0.8,who:"caller",text:"Hi — I need a table for four, tonight if you can."},
  {at:3.6,who:"agent",text:"Tonight, four people. We have 7:30 and 8:15 free."},
  {at:7.0,who:"caller",text:"7:30 is late for us. Anything earlier?"},
  {at:9.6,who:"agent",text:"6:45 just opened up — I'll hold it for you."},
  {at:12.8,who:"caller",text:"Perfect. Under the name Rahman."},
  {at:15.2,who:"agent",text:"Booked, 6:45 for four. Text confirmation is on its way."},
  {at:19.0,who:"caller",text:"One more thing — is there parking?"},
  {at:21.2,who:"agent",text:"Valet from 6 pm, and I've added a note to your booking. Anything else?"},
  {at:25.0,who:"caller",text:"That's everything. Thanks."},
];

const STEPS=[{t:3.4,tag:"01",label:"Live intent + calendar lookup"},{t:9.4,tag:"02",label:"Objection handled autonomously"},{t:15.0,tag:"03",label:"Booking written · SMS sent"}];

export const CallingAgent: React.FC=()=>{
  const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const t=frame/fps;
  const enter=spring({frame,fps,config:{damping:24,stiffness:110}});
  const tt=Math.min(t,26.6);
  const live = t>1.2;
  const bars=Array.from({length:52},(_,i)=>6+Math.abs(Math.sin(tt*6+i*0.5))*(18+((i*7)%22)));
  const last=SCRIPT.filter(l=>t>=l.at).slice(-3);

  const sfx:[number,string,number][]=[[0.5,"notify",0.5],[3.4,"click",0.5],[7.0,"notify",0.45],[9.6,"typing",0.4],
    [12.8,"notify",0.45],[15.0,"chime",0.85],[19.0,"notify",0.45],[21.2,"typing",0.4],[25.0,"chime",0.7],[26.4,"whoosh",0.5]];

  return (
    <AbsoluteFill style={{background:C.canvas,fontFamily:HEAD}}>
      <Loop durationInFrames={30*30}>
        <Audio src={staticFile("audio/music.mp3")} volume={(f)=>{
          const s=f/fps, near=sfx.some(([a])=>Math.abs(s-a)<0.55);
          return (near?0.045:0.11)*interpolate(s,[29,30],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
        }}/>
      </Loop>
      {sfx.map(([a,n,v],i)=>(<Sequence key={i} from={Math.round(a*fps)} durationInFrames={20}><Audio src={staticFile(`audio/${n}.wav`)} volume={v}/></Sequence>))}

      <div style={{position:"absolute",top:34,left:80,right:80}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:11,height:11,borderRadius:6,background:C.mint,boxShadow:`0 0 ${8+6*Math.abs(Math.sin(tt*3))}px ${C.mint}`}}/>
            <span style={{color:C.mint,border:`1px solid ${C.mint}`,borderRadius:6,padding:"4px 10px",fontSize:14,letterSpacing:3,fontWeight:700}}>LIVE CALL</span>
          </div>
          <span style={{color:C.meta,fontSize:18,letterSpacing:2}}>AI CALLING AGENT · ANSWERED IN 1.2 s</span>
        </div>
        <div style={{color:C.white,fontSize:46,fontWeight:800,marginTop:12,letterSpacing:-0.5}}>
          A full booking, handled before the phone stopped ringing.
        </div>
      </div>

      {/* left: live call */}
      <div style={{position:"absolute",left:80,top:190,width:820,height:780,background:C.surface,
        border:`1px solid ${live?`rgba(52,211,153,${0.28+0.3*Math.abs(Math.sin(tt*2.2))})`:C.hair}`,borderRadius:22,padding:26,opacity:enter}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
          <div style={{color:C.white,fontSize:24,fontWeight:700}}>+1 (415) 555-0134</div>
          <div style={{color:C.meta,fontSize:18,fontFamily:MONO}}>{t<1.2?"ringing…":`00:${String(Math.floor(Math.max(0,t-1.2))).padStart(2,"0")}`}</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:4,height:70,marginTop:6}}>
          {bars.map((h,i)=>(<div key={i} style={{width:6,height:h,borderRadius:3,background:i%4===0?C.mint:"rgba(52,211,153,.35)"}}/>))}
        </div>
        <div style={{marginTop:6}}>
          {last.map((l,i)=>{
            const a=k(t,l.at); if(a<=0) return null; const mine=l.who==="agent";
            return (<div key={i} style={{display:"flex",justifyContent:mine?"flex-end":"flex-start",opacity:a,transform:`translateY(${(1-a)*8}px)`}}>
              <div style={{maxWidth:640,background:mine?C.ai:C.them,border:`1px solid ${mine?C.aiBorder:C.hair}`,borderRadius:16,
                borderTopRightRadius:mine?4:16,borderTopLeftRadius:mine?16:4,padding:"14px 18px",marginBottom:12}}>
                <div style={{color:C.meta,fontSize:15,letterSpacing:1.5,marginBottom:6}}>{mine?"AGENT":"CALLER"}</div>
                <div style={{color:C.white,fontSize:25,lineHeight:1.45}}>{l.text}</div>
              </div>
            </div>);
          })}
        </div>
        <div style={{position:"absolute",left:26,right:26,bottom:24,display:"flex",gap:10}}>
          {STEPS.map((s,i)=>{const a=k(t,s.t);return (<div key={i} style={{flex:1,opacity:a,background:"rgba(52,211,153,.10)",
            border:`1px solid rgba(52,211,153,${a*0.5})`,borderRadius:12,padding:"10px 12px"}}>
            <div style={{color:C.mint,fontSize:15,fontFamily:MONO,fontWeight:700}}>{s.tag}</div>
            <div style={{color:"#9FF0D2",fontSize:16,marginTop:4,lineHeight:1.3}}>{s.label}</div>
          </div>);})}
        </div>
      </div>

      {/* right: system actions */}
      <div style={{position:"absolute",right:80,top:190,width:920,height:780,background:C.surface,
        border:`1px solid rgba(52,211,153,${0.26+0.3*Math.abs(Math.sin(tt*2))})`,borderRadius:22,padding:26,opacity:enter,
        boxShadow:`0 0 34px rgba(52,211,153,${0.08+0.07*Math.abs(Math.sin(tt*2))})`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
          <div style={{color:C.mint,fontSize:19,letterSpacing:3,fontWeight:700}}>SYSTEM ACTIONS</div>
          <div style={{color:C.meta,fontSize:18,fontFamily:MONO}}>0 dropped · 1 booking</div>
        </div>
        <div style={{height:1,background:C.hair,margin:"16px 0 18px"}}/>

        <div style={{background:"#0C1116",border:`1px solid ${C.hair}`,borderRadius:16,padding:"16px 20px",marginBottom:14,opacity:k(t,3.4)}}>
          <div style={{color:C.meta,fontSize:17,fontFamily:MONO}}>CALENDAR · TONIGHT</div>
          <div style={{display:"flex",gap:12,marginTop:12}}>
            {[["6:45 PM","opened"],["7:30 PM","busy"],["8:15 PM","busy"]].map(([slot,state],i)=>(
              <div key={i} style={{flex:1,borderRadius:10,padding:"12px 14px",textAlign:"center",
                background:i===0?"rgba(52,211,153,.14)":"rgba(255,255,255,.03)",
                border:`1px solid ${i===0?C.mint:C.hair}`}}>
                <div style={{color:i===0?C.mint:C.meta,fontSize:24,fontFamily:MONO,fontWeight:700}}>{slot}</div>
                <div style={{color:C.meta,fontSize:15,marginTop:4}}>{state}</div>
              </div>))}
          </div>
        </div>

        <div style={{background:"#0C1116",border:`1px solid ${C.hair}`,borderRadius:16,padding:"16px 20px",marginBottom:14,opacity:k(t,9.6)}}>
          <div style={{color:C.meta,fontSize:17,fontFamily:MONO}}>OBJECTION · "7:30 IS LATE"</div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginTop:10}}>
            <span style={{fontSize:22}}>⚡</span>
            <span style={{color:"#9FF0D2",fontSize:21}}>Searched earlier slots · released 6:45 hold · offered alternative</span>
          </div>
        </div>

        <div style={{background:"rgba(52,211,153,.10)",border:`1px solid ${C.mint}`,borderRadius:16,padding:"16px 20px",marginBottom:14,opacity:k(t,15.2)}}>
          <div style={{color:C.mint,fontSize:26,fontFamily:MONO,fontWeight:800}}>✓ BOOKED · 6:45 PM · 4 guests · Rahman</div>
          <div style={{color:C.meta,fontSize:19,marginTop:6}}>Confirmation SMS sent · calendar updated · CRM note written</div>
        </div>

        <div style={{background:"#0C1116",border:`1px solid ${C.hair}`,borderRadius:16,padding:"16px 20px",opacity:k(t,21.2)}}>
          <div style={{color:C.meta,fontSize:17,fontFamily:MONO}}>WARM TRANSFER · IF ASKED</div>
          <div style={{color:C.white,fontSize:20,marginTop:8}}>
            Guest asked about parking → answered from knowledge base, note added to booking. No human needed.
          </div>
        </div>
      </div>

      {t>26.6 && (
        <div style={{position:"absolute",left:80,right:80,bottom:26,background:"rgba(9,11,14,.92)",border:`1px solid ${C.hair}`,
          borderRadius:16,padding:"16px 26px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{color:C.mint,fontSize:24,fontFamily:MONO,fontWeight:800}}>1.2 s answer</span>
          <span style={{color:C.meta,fontSize:20}}>·</span>
          <span style={{color:C.white,fontSize:22}}>1 booking closed</span>
          <span style={{color:C.meta,fontSize:20}}>·</span>
          <span style={{color:C.mint,fontSize:24,fontFamily:MONO,fontWeight:800}}>$0 human time</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
