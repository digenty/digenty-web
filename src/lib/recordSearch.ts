import { Parent } from "@/api/types";

export const uniqueById = <T extends { id: number }>(items: T[] | null | undefined): T[] => {
  const seen = new Set<number>();
  return (items ?? []).filter(item => item && !seen.has(item.id) && seen.add(item.id));
};

export const searchWords = (search?: string) => (search ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);

export const longestWord = (words: string[]) => words.reduce((longest, word) => (word.length > longest.length ? word : longest), "");

export const matchesAllWords = (words: string[], ...fields: (string | null | undefined)[]) => {
  const text = fields.filter(Boolean).join(" ").toLowerCase();
  return words.every(word => text.includes(word));
};

/** Cuts a list we already hold into the page shape the backend's paged endpoints return. */
export const toPage = <T>(items: T[], page: number, size: number) => {
  const content = items.slice(page * size, (page + 1) * size);
  return {
    content,
    number: page,
    size,
    numberOfElements: content.length,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
    last: (page + 1) * size >= items.length,
  };
};

/**
 * The backend can hold the same child against one parent several times, and stores the relationship on the link rather than
 * on the parent. Every parent read from the API goes through here, so screens show (and send back) each child once.
 */
export const normalizeParent = <T extends Partial<Parent>>(parent: T): T => {
  if (!parent) return parent;
  const linkedStudents = uniqueById(parent.linkedStudents);
  const relationship = parent.relationship ?? (linkedStudents.find(s => s.relationship)?.relationship as Parent["relationship"]) ?? null;
  return { ...parent, linkedStudents, relationship };
};
