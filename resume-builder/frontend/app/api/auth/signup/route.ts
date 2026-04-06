import { NextResponse } from "next/server";
import axios from "axios";
import { setAuthCookies } from "@/lib/auth";
import { backendApi } from "@/lib/backend-api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await backendApi.post("/auth/signup", body);
    const payload = response.data;

    await setAuthCookies(
      payload.tokens.access_token,
      payload.tokens.refresh_token,
      payload.tokens.expires_in
    );

    return NextResponse.json(payload, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        { detail: error.response?.data?.detail || "Signup failed." },
        { status: error.response?.status || 500 }
      );
    }

    return NextResponse.json({ detail: "Signup failed." }, { status: 500 });
  }
}
