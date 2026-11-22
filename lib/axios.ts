import axios, { AxiosError } from "axios";

const baseUrl =
  typeof window === "undefined" ? `${process.env.NEXT_URL}/api` : "/api";

export type ApiErrorBody = {
  error?: string;
  errors?: Record<string, string[]>;
};

export class ApiError extends Error {
  status: number;
  body: ApiErrorBody;
  constructor(status: number, body: ApiErrorBody) {
    super(body.error || "Request failed");
    this.status = status;
    this.body = body;
  }
}

export const apiClient = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status ?? 500;

    // Session expired or missing: send the user back to sign in.
    if (status === 401 && typeof window !== "undefined") {
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }

    const body = error.response?.data ?? { error: "Network error" };
    return Promise.reject(new ApiError(status, body));
  },
);
