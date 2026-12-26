import { randomBytes } from "node:crypto";

export function newToken(bytes = 18): string {
  return randomBytes(bytes).toString("base64url");
}

export function newId(prefix = ""): string {
  return `${prefix}${randomBytes(8).toString("hex")}`;
}
