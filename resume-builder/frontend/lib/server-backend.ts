import axios, { type AxiosRequestConfig, type Method } from "axios";
import { backendApi } from "@/lib/backend-api";
import { clearAuthCookies, getAuthTokens, setAuthCookies } from "@/lib/auth";

type RequestOptions = {
  method: Method;
  url: string;
  data?: unknown;
  params?: AxiosRequestConfig["params"];
};

async function performRequest(accessToken: string, options: RequestOptions) {
  return backendApi.request({
    method: options.method,
    url: options.url,
    data: options.data,
    params: options.params,
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });
}

export async function authorizedBackendRequest(options: RequestOptions) {
  const { accessToken, refreshToken } = await getAuthTokens();

  if (!accessToken && !refreshToken) {
    return { ok: false as const, status: 401, detail: "Not authenticated." };
  }

  try {
    if (!accessToken && refreshToken) {
      const refreshResponse = await backendApi.post("/auth/refresh", {
        refresh_token: refreshToken
      });
      const tokens = refreshResponse.data;
      await setAuthCookies(tokens.access_token, tokens.refresh_token, tokens.expires_in);
      const response = await performRequest(tokens.access_token, options);
      return { ok: true as const, response };
    }

    const response = await performRequest(accessToken as string, options);
    return { ok: true as const, response };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401 && refreshToken) {
      try {
        const refreshResponse = await backendApi.post("/auth/refresh", {
          refresh_token: refreshToken
        });
        const tokens = refreshResponse.data;
        await setAuthCookies(tokens.access_token, tokens.refresh_token, tokens.expires_in);
        const response = await performRequest(tokens.access_token, options);
        return { ok: true as const, response };
      } catch (refreshError) {
        await clearAuthCookies();
        if (axios.isAxiosError(refreshError)) {
          return {
            ok: false as const,
            status: refreshError.response?.status || 401,
            detail: refreshError.response?.data?.detail || "Not authenticated."
          };
        }
        return { ok: false as const, status: 401, detail: "Not authenticated." };
      }
    }

    if (axios.isAxiosError(error)) {
      return {
        ok: false as const,
        status: error.response?.status || 500,
        detail: error.response?.data?.detail || "Request failed."
      };
    }

    return { ok: false as const, status: 500, detail: "Request failed." };
  }
}
