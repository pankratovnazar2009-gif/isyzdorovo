import { Composition } from "remotion";
import { Overview, TOTAL } from "./overview";

export const Root: React.FC = () => (
  <Composition id="Overview" component={Overview} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
