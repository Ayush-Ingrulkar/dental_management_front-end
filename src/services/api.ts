import axios, { AxiosError } from "axios";

export const api = axios.create({
  baseURL: import.meta.env["VITE_API_URL"],
  headers: {
    "Content-Type": "application/json",
  },
});

const TOKEN_KEY = "dentalcare.token";

// Attach JWT automatically to protected API requests
api.interceptors.request.use((config) => {
  if (
    typeof window !== "undefined" &&
    !config.url?.endsWith("/auth/login")
  ) {
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }
  }

  return config;
});

// Handle expired sessions
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (
      error.response?.status === 401 &&
      error.config?.headers?.["Authorization"]
    ) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("dentalcare:session-invalid"));
    }

    return Promise.reject(error);
  }
);

// Error handling
export function errorMessage(error: unknown): string {
  const e = error as AxiosError<any>;

  if (!e.isAxiosError) {
    return "Something went wrong. Please try again.";
  }

  if (!e.response) {
    return "Unable to connect to the backend server.";
  }

  const { status, data } = e.response;

  if (status === 401) return "Invalid credentials or expired session.";
  if (status === 403) return "You don't have permission to perform this action.";
  if (status === 404) return "Requested resource was not found.";
  if (status === 409) return "This operation conflicts with existing data.";
  if (status === 400) return "Please check the submitted information.";

  return data?.message || "Server error. Please try again later.";
}