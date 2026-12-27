/**
 * `placeholderData` for paged lists: keeps the old rows on screen while another page (or search) loads, but only when nothing else
 * in the query key changed. Plain `keepPreviousData` also keeps them when the branch or term changes, which puts one branch's
 * money under another branch's name until the new figures arrive.
 *
 * @param key the query key being loaded
 * @param pagingIndexes positions in the key that may change without the old data becoming wrong (page, size, search)
 */
export const keepPreviousPage =
  (key: readonly unknown[], pagingIndexes: number[]) =>
  <T>(previousData: T | undefined, previousQuery?: { queryKey: readonly unknown[] }): T | undefined =>
    previousQuery && key.every((part, i) => pagingIndexes.includes(i) || Object.is(part, previousQuery.queryKey[i])) ? previousData : undefined;
