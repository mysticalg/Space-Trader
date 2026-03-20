import crypto from "node:crypto";

const SCRYPT_KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString(
    "hex"
  );
  return `scrypt$${salt}$${derivedKey}`;
}

export function verifyPasswordHash(
  password: string,
  storedHash: string | null | undefined
): boolean {
  if (!storedHash) {
    return false;
  }

  const [algorithm, salt, expectedKey] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !expectedKey) {
    return false;
  }

  const actualKey = crypto.scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  const expectedBuffer = Buffer.from(expectedKey, "hex");

  if (actualKey.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualKey, expectedBuffer);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
