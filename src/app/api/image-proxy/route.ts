import { hasValidSessionCookie } from "@/lib/session-cookie";
import { NextResponse } from "next/server";

const MAX_BYTES = 5 * 1024 * 1024;
// Only our own storage: this must never become a way to fetch arbitrary URLs.
const ALLOWED_HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.digitaloceanspaces\.com$/i;

/**
 * Serves a stored image from our own origin, so the browser can draw it into a canvas for report exports
 * (signatures and logos sit on a host that sends no CORS headers). `?url=https://<bucket>.digitaloceanspaces.com/...`
 */
export async function GET(req: Request) {
  if (!(await hasValidSessionCookie())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  let target: URL;
  try {
    target = new URL(new URL(req.url).searchParams.get("url") ?? "");
  } catch {
    return NextResponse.json({ error: "Invalid url" }, { status: 400 });
  }
  if (target.protocol !== "https:" || target.port || !ALLOWED_HOST.test(target.hostname)) {
    return NextResponse.json({ error: "Host not allowed" }, { status: 400 });
  }

  try {
    const upstream = await fetch(target, { redirect: "error" });
    const type = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok) return NextResponse.json({ error: "Not found" }, { status: upstream.status === 404 ? 404 : 502 });
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(type)) return NextResponse.json({ error: "Not an image" }, { status: 415 });

    const body = await upstream.arrayBuffer();
    if (body.byteLength > MAX_BYTES) return NextResponse.json({ error: "Image too large" }, { status: 413 });

    return new Response(body, {
      headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return NextResponse.json({ error: "Could not load image" }, { status: 502 });
  }
}
