export const MAX_PROOF_BYTES = 5 * 1024 * 1024;
export const MAX_PROOF_FILES = 3;
export const ACCEPTED_PROOF_TYPES = "application/pdf,image/png,image/jpeg";

export type UploadedProof = { url: string; name: string };

const KEY_IN_URL = /((?:payment-proofs|uploads)\/[\w-]+\.\w+)(?:\?.*)?$/;

/**
 * Receipts are private, so the stored URL can't be opened directly. This turns it into our authenticated proxy link.
 * URLs we don't recognise (e.g. a proof the backend hosts elsewhere) are returned unchanged.
 */
export const proofViewUrl = (url: string) => {
  const key = KEY_IN_URL.exec(url)?.[1];
  return key ? `/api/payment-proof?key=${encodeURIComponent(key)}` : url;
};

export const isImageProof = (url: string) => /\.(png|jpe?g|webp)$/i.test(url.split("?")[0]);

export const proofFileName = (url: string) => decodeURIComponent(url.split("?")[0].split("/").pop() ?? "Receipt");

/** Throws an Error whose message is safe to show the user. */
export const uploadPaymentProof = async (file: File): Promise<UploadedProof> => {
  if (file.size > MAX_PROOF_BYTES) throw new Error(`${file.name} is larger than 5MB`);

  const formData = new FormData();
  formData.append("file", file);

  let response: Response;
  try {
    response = await fetch("/api/payment-proof", { method: "POST", body: formData });
  } catch {
    throw new Error(`Could not upload ${file.name}. Check your connection and try again`);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.url) {
    throw new Error(response.status === 401 ? "Your session has expired. Please sign in again" : (body?.error ?? `Could not upload ${file.name}`));
  }
  return { url: body.url as string, name: file.name };
};
