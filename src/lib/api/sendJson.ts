import { apiJson } from "./apiFetch";

export function sendJson<T>(method: "POST" | "PATCH" | "DELETE", path: string, body: unknown): Promise<T> {
  return apiJson<T>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const postJson = <T>(path: string, body: unknown) => sendJson<T>("POST", path, body);
