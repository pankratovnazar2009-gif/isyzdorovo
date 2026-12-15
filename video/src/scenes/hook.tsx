import { AbsoluteFill } from "remotion";
import { WordReveal } from "../components/motion";

/** 0–3 с: питання, яке щодня ставить собі кожен, і відповідь. */
export const Hook: React.FC = () => (
  <AbsoluteFill style={{ justifyContent: "center", padding: "0 110px", gap: 60 }}>
    <WordReveal text="Що їсти сьогодні?" size={150} per={4} />
    <WordReveal text="Вже вирішено." size={150} delay={40} per={5} highlight={1} />
  </AbsoluteFill>
);
