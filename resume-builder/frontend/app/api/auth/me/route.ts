import { NextResponse } from "next/server";
import axios from "axios";
import { backendApi } from "@/lib/backend-api";
import { clearAuthCookies, getAuthTokens, setAuthCookies } from "@/lib/auth";

async function requestCurrentUser(accessToken: string) {
  return backendApi.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });
}

export async function GET() {
  const { accessToken, refreshToken } = await getAuthTokens();

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ detail: "Not authenticated." }, { status: 401 });
  }

  try {
    if (!accessToken && refreshToken) {
      const refreshResponse = await backendApi.post("/auth/refresh", {
        refresh_token: refreshToken
      });
      const refreshed = refreshResponse.data;
      await setAuthCookies(refreshed.access_token, refreshed.refresh_token, refreshed.expires_in);
      const userResponse = await requestCurrentUser(refreshed.access_token);
      return NextResponse.json(userResponse.data);
    }

    const response = await requestCurrentUser(accessToken as string);
    return NextResponse.json(response.data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401 && refreshToken) {
      try {
        const refreshResponse = await backendApi.post("/auth/refresh", {
          refresh_token: refreshToken
        });
        const refreshed = refreshResponse.data;
        await setAuthCookies(refreshed.access_token, refreshed.refresh_token, refreshed.expires_in);
        const userResponse = await requestCurrentUser(refreshed.access_token);
        return NextResponse.json(userResponse.data);
      } catch {
        await clearAuthCookies();
      }
    }

    return NextResponse.json({ detail: "Not authenticated." }, { status: 401 });
  }
}
