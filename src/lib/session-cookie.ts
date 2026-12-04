import { cookies } from "next/headers";

/**
 * Route handlers are outside the middleware matcher, so they check the session themselves.
 * The backend remains the real authority on who may do what; this only keeps anonymous callers off our storage.
 */
export const hasValidSessionCookie = async (): Promise<boolean> => {
  const token = (await cookies()).get("token")?.value;
  if (!token) return false;

  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as { exp?: number };
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};
