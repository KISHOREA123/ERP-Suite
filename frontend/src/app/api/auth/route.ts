import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3001";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";

    const response = await fetch(`${BACKEND_URL}/api/auth`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "x-forwarded-for": ip 
      },
      body: JSON.stringify(body),
    });

    const result = await response.json();
    if (!response.ok) {
      return NextResponse.json({ success: false, error: result.error || "SSO validation failed" }, { status: response.status });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Auth API proxy error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
