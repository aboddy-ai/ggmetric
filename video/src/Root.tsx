import { Composition } from "remotion";
import { GRADE_DAY_FRAMES, GradeDay, type GradeDayProps } from "./GradeDay";
import { Movers, MOVERS_FRAMES, type MoversProps } from "./Movers";
import { NEW_CALL_FRAMES, NewCall, type NewCallProps } from "./NewCall";

const FORMATS = [
  { id: "vertical", width: 1080, height: 1920 },
  { id: "square", width: 1080, height: 1080 },
] as const;

// Preview props for Remotion Studio only. Real renders pass data from /api/clips.
const sampleGrade: GradeDayProps = {
  title: "Call of Duty: Modern Warfare 4",
  studio: "Infinity Ward",
  flopRisk: 26,
  calledBand: "Solid",
  outcome: "Solid",
  finalScore: 31.4,
  art: null,
};
const sampleCall: NewCallProps = { title: "The Duskbloods", studio: "FromSoftware", flopRisk: 26, band: "Solid", releaseLabel: "March 18, 2027", art: null };
const sampleMovers: MoversProps = {
  weekLabel: "Week of December 21, 2026",
  risers: [{ title: "Example Rising Game", studio: "Studio", flopRisk: 48, delta: 6, band: "Mixed", art: null }],
  fallers: [{ title: "Nubby's Number Factory", studio: "MogDogBlog", flopRisk: 30, delta: -7, band: "Solid", art: null }],
};

export function Root() {
  return (
    <>
      {FORMATS.map((f) => (
        <Composition
          key={`grade-${f.id}`}
          id={`GradeDay-${f.id}`}
          component={GradeDay}
          durationInFrames={GRADE_DAY_FRAMES}
          fps={30}
          width={f.width}
          height={f.height}
          defaultProps={sampleGrade}
        />
      ))}
      {FORMATS.map((f) => (
        <Composition
          key={`movers-${f.id}`}
          id={`Movers-${f.id}`}
          component={Movers}
          durationInFrames={MOVERS_FRAMES}
          fps={30}
          width={f.width}
          height={f.height}
          defaultProps={sampleMovers}
        />
      ))}
      {FORMATS.map((f) => (
        <Composition
          key={`call-${f.id}`}
          id={`NewCall-${f.id}`}
          component={NewCall}
          durationInFrames={NEW_CALL_FRAMES}
          fps={30}
          width={f.width}
          height={f.height}
          defaultProps={sampleCall}
        />
      ))}
    </>
  );
}
