import { useMemo } from "react";

import { Term } from "@/api/types";
import { CURRENT_WEEK } from "@/components/LessonNotes/mockData";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useLessonNoteStore } from "@/store/lessonNote";

/** The school's terms, plus which one the lesson note screens are showing. */
export const useLessonTerms = () => {
  const { schoolId } = useLoggedInUser();
  const { data } = useGetTerms(schoolId);
  const selectedId = useLessonNoteStore(state => state.termId);

  const terms: Term[] = useMemo(() => data?.data?.terms ?? [], [data]);
  const sessionName: string = data?.data?.academicSessionName ?? "";
  const activeTerm = terms.find(term => term.isActiveTerm);

  const labelFor = (termId?: number) => {
    const term = terms.find(item => item.termId === termId) ?? activeTerm;
    if (!term) return CURRENT_WEEK.term;
    const name = term.term.charAt(0) + term.term.slice(1).toLowerCase();
    return `${name} term, ${sessionName}`;
  };

  return {
    terms,
    activeTerm,
    labelFor,
    termId: selectedId ?? activeTerm?.termId,
    /** The sample data belongs to the active term, so any other term is shown as empty. */
    isOtherTerm: !!selectedId && !!activeTerm && selectedId !== activeTerm.termId,
  };
};
