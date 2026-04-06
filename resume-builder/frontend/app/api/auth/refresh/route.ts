import { NextResponse } from "next/server";
import axios from "axios";
import { getAuthTokens, setAuthCookies } from "@/lib/auth";
import { backendApi } from "@/lib/backend-api";

export async function POST() {
  const { refreshToken } = await getAuthTokens();

  if (!refreshToken) {
    return NextResponse.json({ detail: "Refresh token missing." }, { status: 401 });
  }

  try {
    const response = await backendApi.post("/auth/refresh", { refresh_token: refreshToken });
    const payload = response.data;
    await setAuthCookies(payload.access_token, payload.refresh_token, payload.expires_in);
    return NextResponse.json(payload);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        { detail: error.response?.data?.detail || "Unable to refresh session." },
        { status: error.response?.status || 500 }
      );
    }

    return NextResponse.json({ detail: "Unable to refresh session." }, { status: 500 });
  }
}
