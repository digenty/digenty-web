import { ClassLevel } from "@/api/types";
import { useGetClassLevel } from "@/hooks/queryHooks/useClass";
import { useGetPrincipalCommentByLevel } from "@/hooks/queryHooks/useResult";
import { extractUniqueLevelsByType } from "@/lib/utils";
import { COMMENT_AUTHOR_TITLES } from "@/queries/result";
import { useLessonFormatStore } from "@/store/lessonFormat";

/** Whether a class such as "JSS 1 Mathematics" belongs to a level such as JSS 1 to 3. */
const isInLevel = (className: string, { classNamePrefix, classStart, classEnd }: ClassLevel) => {
  const [, prefix, number] = className.match(/^(.*?)\s*(\d+)/) ?? [];
  return prefix?.toLowerCase() === classNamePrefix?.trim().toLowerCase() && Number(number) >= classStart && Number(number) <= classEnd;
};

/**
 * The school's own words for a lesson note and the person who checks it, ready for the middle of a sentence too.
 * The person is the one named on report cards for the level of `className`, or for the school's first level when there is no class.
 */
export const useLessonWords = (className = "") => {
  const { note } = useLessonFormatStore(state => state.words);
  const { data: classLevels } = useGetClassLevel();
  const levels = extractUniqueLevelsByType(classLevels?.data ?? []);
  const level = levels.find(item => isInLevel(className, item)) ?? levels[0];
  const { data: comment } = useGetPrincipalCommentByLevel(level?.id);
  // The Report Comment screen starts from Principal too.
  const checker = COMMENT_AUTHOR_TITLES[comment?.data?.authorTitle ?? "PRINCIPAL"];
  return { note, checker, noteLower: note.toLowerCase(), checkerLower: checker.toLowerCase() };
};
