import "server-only";
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { del, get, hit, set, storeReady } from "./store";

const COOKIE = "dragon_admin";
const DAYS = 14;
const kdf = promisify(scrypt) as (p: string, s: string, n: number) => Promise<Buffer>;

type Auth = { hash?: string; salt?: string; secret: string };

/** First visit: a signing secret is made and kept. The password starts as
    ADMIN_PASSWORD; once changed from the dashboard, only its hash counts. */
async function auth(): Promise<Auth> {
  const a = await get<Auth>("auth");
  if (a) return a;
  const made: Auth = { secret: randomBytes(32).toString("hex") };
  await set("auth", made);
  return made;
}

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
const sha = (s: string) => createHash("sha256").update(s).digest();
const sign = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

/** Set up, with a password to sign in with */
export async function loginReady() {
  return storeReady && !!((process.env.ADMIN_PASSWORD ?? "").length >= 8 || (await get<Auth>("auth"))?.hash);
}

/** A first password was given but is too short to be accepted */
export async function firstTooShort() {
  const n = (process.env.ADMIN_PASSWORD ?? "").length;
  return storeReady && n > 0 && n < 8;
}

async function matches(password: string, a: Auth) {
  if (a.hash && a.salt) return same(await kdf(password, a.salt, 64), Buffer.from(a.hash, "hex"));
  const first = process.env.ADMIN_PASSWORD ?? "";
  return first.length >= 8 && same(sha(password), sha(first));
}

async function rateKey(what: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  return `rate:${what}:${sha(ip).toString("hex").slice(0, 24)}`;
}

async function open(secret: string) {
  const exp = Date.now() + DAYS * 864e5;
  (await cookies()).set(COOKIE, `${exp}.${sign(String(exp), secret)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.DRAGON_LOCAL !== "1",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function signIn(password: string): Promise<string | null> {
  if (!(await loginReady())) return "الداشبورد لسه محتاجة تتظبط على Vercel.";
  const key = await rateKey("login");
  if ((await hit(key, 900)) > 6) return "محاولات كتير. استنى ربع ساعة وجرّب تاني.";
  const a = await auth();
  if (password.length > 200 || !(await matches(password, a))) return "كلمة السر غلط.";
  await del(key);
  await open(a.secret);
  return null;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c || !storeReady) return false;
  const [exp, mac] = c.split(".");
  if (!exp || !mac || !(Number(exp) > Date.now())) return false;
  const a = await get<Auth>("auth");
  return !!a && same(Buffer.from(mac), Buffer.from(sign(exp, a.secret)));
}

/** For pages and server actions */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function changePassword(current: string, next: string, again: string): Promise<string | null> {
  const key = await rateKey("password");
  if ((await hit(key, 900)) > 6) return "محاولات كتير. استنى ربع ساعة وجرّب تاني.";
  if (next.length < 8 || next.length > 200) return "كلمة السر الجديدة لازم تكون ٨ حروف أو أكتر.";
  if (next !== again) return "كلمة السر الجديدة مش زي التأكيد.";
  const a = await auth();
  if (!(await matches(current, a))) return "كلمة السر الحالية غلط.";
  const salt = randomBytes(16).toString("hex");
  // a new secret signs every other device out
  const made: Auth = { salt, hash: (await kdf(next, salt, 64)).toString("hex"), secret: randomBytes(32).toString("hex") };
  await set("auth", made);
  await del(key);
  await open(made.secret);
  return null;
}
