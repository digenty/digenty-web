"use client";
import { SearchInput } from "@/components/SearchInput";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { XIcon } from "lucide-react";

export interface RecipientOption {
  id: number;
  name: string;
  detail?: string;
}

export const MAX_RECIPIENTS = 1000;

// Search-and-tick list for one kind of recipient (parents or staff). Names of ticked people are kept by the caller
// so the chips survive a new search changing the list.
export const RecipientPicker = ({
  title,
  noun,
  options,
  loading,
  search,
  onSearch,
  selected,
  onToggle,
  onClear,
}: {
  title: string;
  noun: string;
  options: RecipientOption[];
  loading: boolean;
  search: string;
  onSearch: (value: string) => void;
  selected: RecipientOption[];
  onToggle: (option: RecipientOption, checked: boolean) => void;
  onClear: () => void;
}) => {
  const selectedIds = new Set(selected.map(s => s.id));
  const full = selected.length >= MAX_RECIPIENTS;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-text-default text-sm font-medium">{title}</p>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-text-muted">
            {selected.length} / {MAX_RECIPIENTS} selected
          </span>
          {selected.length > 0 && (
            <button type="button" onClick={onClear} className="text-text-informative font-medium underline">
              Clear
            </button>
          )}
        </div>
      </div>

      {selected.length > 0 && (
        <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
          {selected.map(person => (
            <span key={person.id} className="bg-bg-state-soft text-text-default flex items-center gap-1 rounded-full py-0.5 pr-1 pl-2.5 text-xs">
              {person.name}
              <button type="button" aria-label={`Remove ${person.name}`} onClick={() => onToggle(person, false)} className="rounded-full p-0.5">
                <XIcon className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <SearchInput
        value={search}
        onChange={e => onSearch(e.target.value)}
        placeholder={`Search ${noun} by name`}
        className="bg-bg-input-soft w-full rounded-md border-none"
      />

      <div className="bg-bg-input-soft max-h-60 overflow-y-auto rounded-md">
        {loading ? (
          <div className="space-y-2 p-3">
            {[0, 1, 2].map(i => (
              <Skeleton key={i} className="bg-bg-card h-6 w-full" />
            ))}
          </div>
        ) : options.length === 0 ? (
          <p className="text-text-muted p-3 text-sm">No {noun} found.</p>
        ) : (
          <ul>
            {options.map(option => {
              const checked = selectedIds.has(option.id);
              return (
                <li key={option.id}>
                  <label className="hover:bg-bg-state-ghost-hover flex cursor-pointer items-center gap-3 px-3 py-2">
                    <Checkbox checked={checked} disabled={!checked && full} onCheckedChange={(c: boolean) => onToggle(option, c)} />
                    <span className="min-w-0">
                      <span className="text-text-default block truncate text-sm">{option.name}</span>
                      {option.detail && <span className="text-text-muted block truncate text-xs">{option.detail}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p className="text-text-muted text-xs">Shows the first matches only. Type a name to find someone specific.</p>
    </div>
  );
};
