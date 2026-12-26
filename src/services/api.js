import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

// Tracks auth-expiry listener registered by AuthContext without circular imports
let onSessionExpired = null;

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

const AUTH_EXPIRED_MESSAGES = new Set([
  "Auth Token not provided",
  "Invalid token",
  "Invalid or expired token",
  "User not found",
]);

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const message = error?.response?.data?.message;
    const requestUrl = error?.config?.url || "";

    const isAuthEndpoint =
      requestUrl.includes("/users/signin") ||
      requestUrl.includes("/users/signup") ||
      requestUrl.includes("/users/logout");

    // Note: backend's isAuthenticated middleware returns HTTP 403 (not 401)
    // for missing/invalid/expired auth cookies. Non-auth 403s (like duplicate
    // channel or workspace member conflict) must NOT log the user out.
    if (
      !isAuthEndpoint &&
      status === 403 &&
      AUTH_EXPIRED_MESSAGES.has(message) &&
      typeof onSessionExpired === "function"
    ) {
      onSessionExpired();
    }

    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error, fallback = "Something went wrong.") {
  const data = error?.response?.data;

  if (data?.errors && typeof data.errors === "object") {
    const firstFieldErrors = Object.values(data.errors).flat().filter(Boolean);
    if (firstFieldErrors.length > 0) {
      return firstFieldErrors.join(" ");
    }
  }

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }

  if (typeof error?.message === "string" && error.message.trim()) {
    return error.message;
  }

  return fallback;
}

export function getApiFieldErrors(error) {
  const fieldErrors = error?.response?.data?.errors;
  if (!fieldErrors || typeof fieldErrors !== "object") {
    return {};
  }

  const normalized = {};
  for (const [key, value] of Object.entries(fieldErrors)) {
    if (Array.isArray(value) && value.length > 0) {
      normalized[key] = String(value[0]);
    } else if (typeof value === "string") {
      normalized[key] = value;
    }
  }
  return normalized;
}
