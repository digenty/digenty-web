import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

/**
 * Loads again everything on the current page that failed. Usually one dropped connection takes several requests down
 * together, so a single Retry button should bring all of them back.
 */
export const useRetryFailed = () => {
  const queryClient = useQueryClient();
  return useCallback(() => {
    queryClient.refetchQueries({ type: "active", predicate: query => query.state.status === "error" });
  }, [queryClient]);
};
