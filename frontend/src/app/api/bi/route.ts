import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3001";

export async function GET(request: Request) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/bi`);
    const result = await response.json();
    if (!response.ok) {
      return NextResponse.json({ success: false, error: result.error || "Failed to fetch BI data" }, { status: response.status });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("BI API proxy error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
