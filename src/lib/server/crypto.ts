import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  scrypt as scryptCb,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";

/**
 * Cryptography helpers. Everything sensitive at rest (client booking details,
 * the admin's two-factor secret) is encrypted with AES-256-GCM using
 * DATA_ENCRYPTION_KEY, so a leaked database dump is unreadable without it.
 */

let masterKey: Buffer | null = null;

function master(): Buffer {
  if (masterKey) return masterKey;
  const raw = process.env.DATA_ENCRYPTION_KEY;
  if (!raw) throw new Error("DATA_ENCRYPTION_KEY is not set. Generate one with: npm run keygen");
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) throw new Error("DATA_ENCRYPTION_KEY must be 32 bytes, base64-encoded (npm run keygen)");
  masterKey = key;
  return key;
}

/** Independent sub-keys per purpose, so one key is never used for two jobs. */
const subKeys = new Map<string, Buffer>();
function subKey(purpose: string): Buffer {
  let k = subKeys.get(purpose);
  if (!k) {
    k = Buffer.from(hkdfSync("sha256", master(), Buffer.alloc(0), `the-star-heaven:${purpose}`, 32));
    subKeys.set(purpose, k);
  }
  return k;
}

/* ───────────── encryption at rest ───────────── */

export function encrypt(plain: string, purpose = "data"): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", subKey(`enc:${purpose}`), iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ["v1", iv.toString("base64url"), tag.toString("base64url"), ct.toString("base64url")].join(".");
}

export function decrypt(token: string, purpose = "data"): string {
  const [v, iv, tag, ct] = token.split(".");
  if (v !== "v1" || !iv || !tag || ct === undefined) throw new Error("Unrecognised ciphertext");
  const decipher = createDecipheriv("aes-256-gcm", subKey(`enc:${purpose}`), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ct, "base64url")), decipher.final()]).toString("utf8");
}

/** Keyed hash, e.g. for IP addresses: lets us rate-limit without storing raw IPs. */
export const keyedHash = (purpose: string, value: string) =>
  createHmac("sha256", subKey(`mac:${purpose}`)).update(value).digest("base64url");

export const sha256 = (value: string) => createHash("sha256").update(value).digest("base64url");

export const randomToken = (bytes = 32) => randomBytes(bytes).toString("base64url");

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/* ───────────── password hashing (scrypt) ───────────── */

const SCRYPT = { N: 2 ** 16, r: 8, p: 1, keylen: 64 };
const scrypt = (pw: string, salt: Buffer, keylen: number, opts: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) => scryptCb(pw.normalize("NFKC"), salt, keylen, opts, (err, key) => (err ? reject(err) : resolve(key))));

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, maxmem: 256 * 1024 * 1024 });
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, n, r, p, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const key = await scrypt(password, Buffer.from(salt, "base64url"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 256 * 1024 * 1024,
  });
  return key.length === expected.length && timingSafeEqual(key, expected);
}

/** Used when an email doesn't exist, so a failed login takes the same time either way. */
let dummyHash: Promise<string> | null = null;
export const getDummyHash = () => (dummyHash ??= hashPassword(randomToken(16)));

/** Rules for the owner password. Returns a problem, or null if it is acceptable. */
export function passwordProblem(pw: string, email = ""): string | null {
  if (pw.length < 12) return "Use at least 12 characters.";
  if (pw.length > 200) return "Use at most 200 characters.";
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(pw)).length;
  if (classes < 3) return "Mix at least three of: lower-case, upper-case, numbers, symbols.";
  const local = email.split("@")[0]?.toLowerCase();
  if (local && local.length >= 4 && pw.toLowerCase().includes(local)) return "Don't include your email name in the password.";
  if (/^(.)\1+$/.test(pw) || /password|starheaven|123456|qwerty/i.test(pw)) return "That password is too easy to guess.";
  return null;
}
