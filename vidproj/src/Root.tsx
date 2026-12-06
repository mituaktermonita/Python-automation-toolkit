import { Composition } from "remotion";
import { Evidence, EvidenceProps } from "./Evidence";
import { CallUI } from "./CallUI";
import { ChatDemo } from "./ChatDemo";
import { DualPane } from "./DualPane";
import { CallingAgent } from "./CallingAgent";

const props: EvidenceProps = {
  shot: "evidence3.png",
  url: "workspaceupdates.googleblog.com",
  date: "24 Nov 2026",
  rect: { x: 534.15625, y: 451.546875, w: 820.84375, h: 96 },
  vw: 1440, vh: 1000,
  quote: "“Technical enforcement begins on February 1, 2027.”",
  emphasis: "February 1, 2027",
};

export const RemotionRoot = () => (
  <>
    <Composition id="Evidence" component={Evidence} durationInFrames={210} fps={30}
      width={1920} height={1080} defaultProps={props} />
    <Composition id="CallUI" component={CallUI} durationInFrames={540} fps={30}
      width={1920} height={1080} />
    <Composition id="ChatDemo" component={ChatDemo} durationInFrames={480} fps={30}
      width={1920} height={1080} />
    <Composition id="DualPane" component={DualPane} durationInFrames={900} fps={30}
      width={1920} height={1080} />
    <Composition id="CallingAgent" component={CallingAgent} durationInFrames={900} fps={30}
      width={1920} height={1080} />
  </>
);
