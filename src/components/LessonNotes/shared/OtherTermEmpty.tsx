import { CardHeading, LessonCard } from "./LessonCard";

export const OtherTermEmpty = ({ term }: { term: string }) => (
  <LessonCard className="py-10 text-center">
    <CardHeading title={`No lesson notes for ${term}`} description="Choose the current term to see this week's notes." />
  </LessonCard>
);
