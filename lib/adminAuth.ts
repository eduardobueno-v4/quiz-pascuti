import { NextRequest } from "next/server";

export function requireAdmin(request: NextRequest): Response | null {
  const token = process.env.ADMIN_TOKEN?.trim();
  if (!token) return null;

  const header = request.headers.get("authorization") || "";
  const headerToken = header.startsWith("Bearer ") ? header.slice(7) : "";
  const queryToken = new URL(request.url).searchParams.get("token") || "";

  if (headerToken === token || queryToken === token) return null;

  return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}
