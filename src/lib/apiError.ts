// Shape of an *unwrapped* error body — GlobalExceptionHandler sends 4xx/5xx without the
// { success, data, ... } envelope that wraps every 2xx response. See api/domain.ts callers:
// they rethrow `error.response?.data` directly, so that's what lands here.
// The axios interceptors (lib/axios/normalize-error.ts) guarantee that object shape even when the
// server sent no JSON (offline, timeout, gateway page, failed file download).
export interface ApiErrorBody {
  status?: number;
  error?: string;
  message?: string;
  errorCode?: string;
  details?: unknown;
  path?: string;
  timestamp?: string;
  traceId?: string;
}

export const getApiErrorCode = (error: unknown): string | undefined => {
  if (error && typeof error === "object" && "errorCode" in error) {
    const code = (error as ApiErrorBody).errorCode;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
};

// What axios says when it has nothing better ("Request failed with status code 400", "Network Error", ...).
// It tells the user nothing, so it counts as "no message" and the caller's own fallback is shown instead.
const GENERIC_TRANSPORT_MESSAGE = /^(request failed with status code \d+|network error|timeout of \d+ms exceeded|aborted|canceled)$/i;

// Messages written for developers ("JSON parse error: Cannot coerce empty String ... AcademicSessionTerm"). Never shown to staff.
const TECHNICAL_MESSAGE = /json parse error|cannot (coerce|deserialize|construct)|failed to convert|\b(java|com|org)\.\w+\.\w+/i;
const TECHNICAL_REPLACEMENT = "Some details are missing or not in the right format. Check the form and try again.";

const usableMessage = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (TECHNICAL_MESSAGE.test(text)) return TECHNICAL_REPLACEMENT;
  return text && !GENERIC_TRANSPORT_MESSAGE.test(text) ? text : undefined;
};

// "Validation failed" says nothing on its own; the useful part is in `details`, which may be a { field: message } map,
// a list of strings, or a list of { field, message }.
const describeDetails = (details: unknown): string | undefined => {
  const text = (value: unknown): string | undefined => {
    if (typeof value === "string") return usableMessage(value);
    if (value && typeof value === "object" && "message" in value) return usableMessage((value as { message?: unknown }).message);
    return undefined;
  };
  if (!details || typeof details !== "object") return text(details);
  const messages = [...new Set(Object.values(details).map(text).filter(Boolean))];
  return messages.length > 0 ? messages.join(". ") : undefined;
};

// The server's own explanation of a failure, or undefined when it gave none. Use it as an error toast's `description`
// (under a title saying what failed) so the description is simply left out when there is nothing to add.
export const getApiErrorReason = (error: unknown): string | undefined => {
  if (typeof error === "string") return usableMessage(error);

  if (error && typeof error === "object") {
    const e = error as ApiErrorBody & { detail?: string };
    const message = usableMessage(e.message);
    if (message && /^validation (failed|error)\.?$/i.test(message)) return describeDetails(e.details) ?? message;
    return message ?? usableMessage(e.error) ?? usableMessage(e.detail);
  }
  return undefined;
};

// Always returns something safe to put in a toast or an error state: the server's own message when there is one, otherwise `fallback`.
export const getApiErrorMessage = (error: unknown, fallback: string): string => getApiErrorReason(error) ?? fallback;

export const SUBSCRIPTION_PATH = "/staff/settings/subscription";

/** The request never got a proper answer (offline, timed out, server down), as opposed to the server saying no. */
export const isServerUnreachable = (error: unknown): boolean => {
  const status = (error as ApiErrorBody | null)?.status;
  return status === 0 || (typeof status === "number" && status >= 500);
};

export const isSubscriptionError = (error: unknown): boolean =>
  getApiErrorCode(error) === "SUBSCRIPTION_REQUIRED" || /subscription/i.test(getApiErrorMessage(error, ""));

// Props for <ErrorComponent /> / <PageEmptyState />: the server's message as the description, and a
// "Go to Subscription" button instead of the usual action when the failure is a missing subscription.
export const getErrorStateProps = (
  error: unknown,
  fallbackDescription = "This is our problem, we are looking into it so as to serve you better",
  // Trying again can't help someone who isn't allowed to see the page, so they get a way out instead.
  action: { buttonText: string; url?: string; retryFailed?: boolean } = (error as ApiErrorBody | null)?.status === 403
    ? { buttonText: "Go to the Home page", url: "/staff/" }
    : { buttonText: "Retry", retryFailed: true },
) => ({
  description: getApiErrorMessage(error, fallbackDescription),
  ...(isSubscriptionError(error) ? { buttonText: "Go to Subscription", url: SUBSCRIPTION_PATH } : action),
});

// Same, for error states whose normal action is a "Retry" callback.
export const getRetryErrorProps = (error: unknown, fallbackDescription: string, retry: () => void) =>
  isSubscriptionError(error)
    ? { description: getApiErrorMessage(error, fallbackDescription), buttonText: "Go to Subscription", url: SUBSCRIPTION_PATH }
    : { description: getApiErrorMessage(error, fallbackDescription), buttonText: "Retry", onClick: retry };

export const getApiErrorDetails = (error: unknown): unknown => {
  if (error && typeof error === "object" && "details" in error) {
    return (error as ApiErrorBody).details;
  }
  return undefined;
};
