import { v4 as uuidv4 } from "uuid";

const STORAGE_KEY = "wh_token";

/** Gets (or lazily creates) this browser's persistent identity token. Browser-only. */
export function getOrCreateIdentityToken(): string {
  if (typeof window === "undefined") {
    throw new Error("getOrCreateIdentityToken can only be called in the browser");
  }

  let token = window.localStorage.getItem(STORAGE_KEY);
  if (!token) {
    token = uuidv4();
    window.localStorage.setItem(STORAGE_KEY, token);
  }
  return token;
}
