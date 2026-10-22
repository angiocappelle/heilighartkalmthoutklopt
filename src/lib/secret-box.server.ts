import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const box = globalThis as typeof globalThis & { __kloptSecretBox__?: string };

function material(): string {
  const fromEnv = process.env.BETTER_AUTH_SECRET?.trim();
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET ontbreekt. Zonder die sleutel zijn versleutelde gegevens na een herstart onleesbaar.");
  }
  box.__kloptSecretBox__ ??= randomBytes(32).toString("hex");
  return box.__kloptSecretBox__;
}

function key(): Buffer {
  return createHash("sha256").update(`klopt-secret:${material()}`).digest();
}

/** Encrypt a secret for the database. Empty stays empty. Already sealed stays sealed. */
export function seal(plain: string): string {
  if (!plain || plain.startsWith("enc1:")) return plain;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc1:${iv.toString("base64url")}.${tag.toString("base64url")}.${body.toString("base64url")}`;
}

/** Decrypt. Old plaintext rows still read. A broken seal becomes empty so it can be typed again. */
export function open(stored: string): string {
  if (!stored || !stored.startsWith("enc1:")) return stored;
  const parts = stored.slice(5).split(".");
  if (parts.length !== 3) return "";
  try {
    const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(parts[0], "base64url"));
    decipher.setAuthTag(Buffer.from(parts[1], "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(parts[2], "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}
