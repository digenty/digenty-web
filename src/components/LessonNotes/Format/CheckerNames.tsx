import Link from "next/link";

import { ClassLevel } from "@/api/types";
import { useGetClassLevel } from "@/hooks/queryHooks/useClass";
import { useGetPrincipalCommentByLevel } from "@/hooks/queryHooks/useResult";
import { extractUniqueLevelsByType } from "@/lib/utils";
import { COMMENT_AUTHOR_TITLES } from "@/queries/result";

const LevelRow = ({ level }: { level: ClassLevel }) => {
  const { data } = useGetPrincipalCommentByLevel(level.id);
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <span className="text-text-subtle">{level.levelName}</span>
      <span className="text-text-default font-semibold">{COMMENT_AUTHOR_TITLES[data?.data?.authorTitle ?? "PRINCIPAL"]}</span>
    </div>
  );
};

/** What teachers read as the name of the person who checks notes. It is the name on report cards, so it is changed there. */
export const CheckerNames = () => {
  const { data } = useGetClassLevel();
  const levels = extractUniqueLevelsByType(data?.data ?? []);
  return (
    <div className="flex flex-col gap-1">
      <p className="text-text-default text-sm font-medium">The person who checks it is called</p>
      {levels.length > 0 && (
        <div className="divide-border-default divide-y">
          {levels.map(level => (
            <LevelRow key={level.id} level={level} />
          ))}
        </div>
      )}
      <p className="text-text-muted text-xs">
        This is the name on your report cards.{" "}
        <Link href="/staff/settings/result?tab=report-comment" className="text-bg-basic-blue-strong font-medium underline">
          Change it in Report Comment
        </Link>
      </p>
    </div>
  );
};
