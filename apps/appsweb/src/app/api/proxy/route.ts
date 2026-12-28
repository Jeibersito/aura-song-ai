import { NextRequest, NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

export async function GET(req: NextRequest) {
  const endpoint = req.nextUrl.searchParams.get("path") ?? "/api/tracks";

  try {
    const data = await apiFetch<unknown>(endpoint);
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  const endpoint = req.nextUrl.searchParams.get("path") ?? "/api/tracks";

  try {
    const body = await req.text();
    const data = await apiFetch<unknown>(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
