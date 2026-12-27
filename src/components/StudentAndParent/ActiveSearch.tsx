import { Button } from "@/components/ui/button";

/** Says that the list below is filtered by a search. Searches are remembered when you come back to the page, so this must be visible. */
export const ActiveSearch = ({ search, onClear }: { search: string; onClear: () => void }) => {
  if (!search.trim()) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-text-muted">
        Showing results for <span className="text-text-default font-medium">“{search.trim()}”</span>
      </span>
      <Button onClick={onClear} variant="ghost" className="text-text-informative h-7 px-2 text-sm font-medium">
        Clear search
      </Button>
    </div>
  );
};
