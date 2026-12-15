import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BgMesh, Grade, Grain, SceneExit, Vignette } from "./components/layers";
import { Cta } from "./scenes/cta";
import { Hook } from "./scenes/hook";
import { Logo } from "./scenes/logo";
import { Portions } from "./scenes/portions";
import { Recipes } from "./scenes/recipes";
import { Today } from "./scenes/today";
import { Week } from "./scenes/week";
import { clamp, theme } from "./theme";

const b = theme.beat;
/** Сцени в долях такту (100 BPM): склейки збігаються з ритмом музики. */
const SCENES = [
  { C: Hook, beats: 5 },
  { C: Logo, beats: 5 },
  { C: Today, beats: 10 },
  { C: Portions, beats: 8 },
  { C: Week, beats: 8 },
  { C: Recipes, beats: 9 },
  { C: Cta, beats: 8 },
];
/** Кадри «попу» всередині сцен: від початку сцени. */
const POPS: Record<number, number[]> = { 3: [62], 4: [58], 6: [34] };

export const TOTAL = SCENES.reduce((s, x) => s + x.beats * b, 0);
const STARTS = SCENES.map((_, i) => SCENES.slice(0, i).reduce((s, x) => s + x.beats * b, 0));

export const Overview: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fadeOut = interpolate(frame, [durationInFrames - 12, durationInFrames - 1], [1, 0], { ...clamp, easing: theme.ease.in });
  let from = 0;
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <BgMesh />
      {SCENES.map(({ C, beats }, i) => {
        const start = from;
        const len = beats * b;
        from += len;
        const last = i === SCENES.length - 1;
        return (
          <Sequence key={i} from={start} durationInFrames={len}>
            {last ? <C /> : <SceneExit duration={len}><C /></SceneExit>}
            {(POPS[i] ?? []).map((p) => (
              <Sequence key={p} from={p - 2} durationInFrames={10}>
                <Audio src={staticFile("sfx/pop.wav")} volume={0.6} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      {STARTS.slice(1).map((st) => (
        <Sequence key={st} from={st - 3} durationInFrames={20}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
        </Sequence>
      ))}
      <Grade />
      <Grain />
      <Vignette />
      <AbsoluteFill style={{ background: theme.colors.bg, opacity: 1 - fadeOut, pointerEvents: "none" }} />
      <Audio src={staticFile("sfx/music.wav")} volume={0.55} />
    </AbsoluteFill>
  );
};
