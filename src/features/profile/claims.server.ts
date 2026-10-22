import { createHash, timingSafeEqual } from "node:crypto";

export function hashClaim(code: string): string {
  return createHash("sha256").update(code.replace(/[\s-]/g, "").toUpperCase()).digest("hex");
}

export function claimMatches(code: string, hash: string): boolean {
  const left = Buffer.from(hashClaim(code));
  const right = Buffer.from(hash);
  return left.length === right.length && timingSafeEqual(left, right);
}
