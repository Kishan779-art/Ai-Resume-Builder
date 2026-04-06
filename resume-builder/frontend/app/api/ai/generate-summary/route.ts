import { NextResponse } from "next/server";
import { authorizedBackendRequest } from "@/lib/server-backend";

export async function POST(request: Request) {
  const body = await request.json();
  const result = await authorizedBackendRequest({
    method: "POST",
    url: "/ai/generate-summary",
    data: body
  });

  if (!result.ok) {
    return NextResponse.json({ detail: result.detail }, { status: result.status });
  }

  return NextResponse.json(result.response.data);
}
