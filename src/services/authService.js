import { apiClient } from "./api";

/**
 * Strips the JWT token from auth responses so only non-sensitive display
 * metadata is kept in frontend memory. Authentication relies solely on the
 * HTTP-only `token` cookie set by the backend.
 */
function pickUserProfile(data) {
  if (!data) return null;
  return {
    id: String(data.id ?? data._id ?? ""),
    username: data.username || "",
    email: data.email || "",
    avatar: data.avatar || "",
  };
}

export async function fetchCurrentUser() {
  const response = await apiClient.get("/users/me");
  return pickUserProfile(response.data?.data);
}

export async function signIn({ email, password }) {
  const response = await apiClient.post("/users/signin", { email, password });
  return pickUserProfile(response.data?.data);
}

export async function signUp({ username, email, password }) {
  const response = await apiClient.post("/users/signup", {
    username,
    email,
    password,
  });
  return pickUserProfile(response.data?.data);
}

export async function logout() {
  const response = await apiClient.post("/users/logout");
  return response.data;
}
