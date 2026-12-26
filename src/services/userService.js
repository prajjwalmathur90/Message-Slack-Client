import { apiClient } from "./api";

export async function fetchAllUsers() {
  const response = await apiClient.get("/users");
  return response.data?.data ?? [];
}
