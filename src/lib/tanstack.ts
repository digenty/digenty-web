import { SESSION_CHANGED_CODE } from "@/lib/session-identity";
import { QueryClient } from "@tanstack/react-query";

export const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        // A request refused because another tab changed the shared login session will be refused again; don't retry it.
        // One that timed out has already kept the user waiting for 30 seconds; show the error and let them decide.
        retry: (failureCount, error) => {
          const code = (error as { errorCode?: string } | null)?.errorCode;
          return failureCount < 2 && code !== SESSION_CHANGED_CODE && code !== "TIMEOUT";
        },
        refetchOnWindowFocus: false,
      },
    },
  });
