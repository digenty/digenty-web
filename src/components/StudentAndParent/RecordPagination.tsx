import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "../ui/button";

type RecordPaginationProps = {
  page: number;
  pageSize: number;
  totalCount: number;
  /** Rows on the current page, used for the "Showing 1–7" range. */
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Plural noun for the summary line, e.g. "students". */
  noun: string;
};

// 1 2 3 … last, sliding around the current page.
const getPages = (current: number, total: number): (number | "gap")[] => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1].filter(p => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
};

export const RecordPagination = ({ page, pageSize, totalCount, pageCount, onPageChange, noun }: RecordPaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const from = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = (page - 1) * pageSize + pageCount;
  const outline = "bg-bg-state-secondary border-border-darker text-text-default h-9 gap-1.5 rounded-xl border px-3 text-sm font-medium";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <p className="text-text-muted text-sm">
        Showing {from.toLocaleString()}–{to.toLocaleString()} of {totalCount.toLocaleString()} {noun}
      </p>

      <div className="flex items-center gap-1.5">
        <Button className={outline} disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          <ArrowLeft className="size-4" /> Previous
        </Button>

        {getPages(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <span key={`gap-${i}`} className="text-text-muted px-1 text-sm">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={cn(
                "size-9 cursor-pointer rounded-xl text-sm font-medium transition-colors",
                p === page ? "bg-[#FFB8E8] text-[#1c1b29]" : "text-text-muted hover:bg-bg-input-soft",
              )}
            >
              {p}
            </button>
          ),
        )}

        <Button className={outline} disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>
          Next <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
};
