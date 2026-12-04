import { PutObjectCommand } from "@aws-sdk/client-s3";
import { spacesClient } from "@/lib/digitalOceanSpaces";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { hasValidSessionCookie } from "@/lib/session-cookie";

export async function POST(req: Request) {
  if (!(await hasValidSessionCookie())) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExtension = file.name.split(".").pop();
    const key = `uploads/${randomUUID()}.${fileExtension}`;

    const command = new PutObjectCommand({
      Bucket: process.env.DIGITAL_OCEAN_SPACES_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      ACL: "public-read",
    });

    await spacesClient.send(command);

    const url = `${process.env.DIGITAL_OCEAN_SPACES_ENDPOINT}/${process.env.DIGITAL_OCEAN_SPACES_BUCKET}/${key}`;

    return NextResponse.json({ url });
  } catch (error) {
    return NextResponse.json({ error: "Upload failed", details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
