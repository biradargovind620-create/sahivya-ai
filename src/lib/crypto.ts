import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getEncryptionKey(): Buffer {
  // Prefer dedicated ENCRYPTION_KEY env var in production; fall back to a deterministic key derived
  // from AUTH_SECRET or DATABASE_URL in sandbox environments.
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.AUTH_SECRET ||
    process.env.DATABASE_URL ||
    "medcheck-ai-local-dev-key-change-in-production";
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptSensitiveText(plainText: string | null | undefined): string | null {
  if (!plainText || plainText.trim() === "") return null;
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = getEncryptionKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText.trim(), "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptSensitiveText(cipherText: string | null | undefined): string {
  if (!cipherText) return "";
  if (!cipherText.startsWith("v1:")) {
    return cipherText;
  }
  try {
    const [, ivB64, tagB64, dataB64] = cipherText.split(":");
    if (!ivB64 || !tagB64 || !dataB64) return "";
    const iv = Buffer.from(ivB64, "base64");
    const authTag = Buffer.from(tagB64, "base64");
    const encrypted = Buffer.from(dataB64, "base64");
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString("hex");
}
