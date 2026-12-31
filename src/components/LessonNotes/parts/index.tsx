import { PartType } from "../types";
import { FileFields } from "./FileFields";
import { ListFields } from "./ListFields";
import { OpenQuestionsFields } from "./OpenQuestionsFields";
import { PreparationFields } from "./PreparationFields";
import { QuizFields } from "./QuizFields";
import { StepsFields } from "./StepsFields";
import { StudentNoteFields } from "./StudentNoteFields";
import { TableFields } from "./TableFields";
import { PartFieldsProps } from "./types";
import { WriteFields } from "./WriteFields";

const FIELDS: Record<PartType, (props: PartFieldsProps) => React.ReactNode> = {
  WRITE: WriteFields,
  LIST: ListFields,
  STEPS: StepsFields,
  TABLE: TableFields,
  QUIZ: QuizFields,
  OPEN_QUESTIONS: OpenQuestionsFields,
  FILE: FileFields,
  PREPARATION: PreparationFields,
  STUDENT_NOTE: StudentNoteFields,
};

/** The form for one part of a note, chosen by how the school said teachers fill it. */
export const PartFields = (props: PartFieldsProps) => {
  const Fields = FIELDS[props.part.type];
  return <Fields {...props} />;
};
