import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { spacesClient } from "@/lib/digitalOceanSpaces";
import { hasValidSessionCookie } from "@/lib/session-cookie";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
};
// `uploads/` is where proofs lived before they were made private, so older receipts still open.
const KEY_PATTERN = /^(payment-proofs|uploads)\/[\w-]+\.\w+$/;

/** Upload a receipt. Stored privately: it can only be read back through the GET below, by a signed-in user. */
export async function POST(req: Request) {
  if (!(await hasValidSessionCookie())) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const extension = ALLOWED_TYPES[file.type];
    if (!extension) return NextResponse.json({ error: "Only PDF, JPG or PNG files are allowed" }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "File must be 5MB or smaller" }, { status: 400 });

    const key = `payment-proofs/${randomUUID()}.${extension}`;
    await spacesClient.send(
      new PutObjectCommand({
        Bucket: process.env.DIGITAL_OCEAN_SPACES_BUCKET,
        Key: key,
        Body: Buffer.from(await file.arrayBuffer()),
        ContentType: file.type,
        ACL: "private",
      }),
    );

    const url = `${process.env.DIGITAL_OCEAN_SPACES_ENDPOINT}/${process.env.DIGITAL_OCEAN_SPACES_BUCKET}/${key}`;
    return NextResponse.json({ url, key, name: file.name });
  } catch (error) {
    return NextResponse.json({ error: "Upload failed", details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

/** Stream a receipt back to a signed-in user. `?key=payment-proofs/<id>.<ext>` */
export async function GET(req: Request) {
  if (!(await hasValidSessionCookie())) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const key = new URL(req.url).searchParams.get("key") ?? "";
  if (!KEY_PATTERN.test(key)) return NextResponse.json({ error: "Invalid file" }, { status: 400 });

  try {
    const object = await spacesClient.send(new GetObjectCommand({ Bucket: process.env.DIGITAL_OCEAN_SPACES_BUCKET, Key: key }));
    if (!object.Body) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return new Response(object.Body.transformToWebStream(), {
      headers: {
        "Content-Type": object.ContentType ?? "application/octet-stream",
        "Content-Disposition": "inline",
        // Receipts hold bank details: never let a shared cache keep a copy.
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "NoSuchKey" || name === "NotFound") return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Log the real cause (bad credentials, access denied, wrong bucket/endpoint...) instead of hiding it behind a generic message.
    console.error("payment-proof GET failed", { key, name, error });
    return NextResponse.json({ error: "Could not load file", reason: name || undefined }, { status: 500 });
  }
}
