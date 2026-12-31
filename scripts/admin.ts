/**
 * Admin command-line tools. Run through npm scripts, e.g. `npm run admin:create`.
 * They read DATABASE_URL and DATA_ENCRYPTION_KEY from the environment or
 * from .env.local (never commit that file).
 *
 *   keygen       print a new DATA_ENCRYPTION_KEY
 *   migrate      create / update the database tables
 *   seed         copy the starter content into the database (only missing sections)
 *   create       create the owner account (password + authenticator app)
 *   reset-2fa    new authenticator secret + recovery codes for the owner
 *   unlock       clear a sign-in lock-out
 */
import { randomBytes } from "node:crypto";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline";
import QRCode from "qrcode";

try {
  process.loadEnvFile(".env.local");
} catch {}

const cmd = process.argv[2];

function ask(question: string, hidden = false): Promise<string> {
  if (!stdin.isTTY) throw new Error("This step needs an interactive terminal.");
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    if (hidden) {
      const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
      out._writeToOutput = (s: string) => {
        if (s.startsWith(question)) out.output.write(s);
        else if (s.includes("\n") || s.includes("\r")) out.output.write("\n");
        else out.output.write("*".repeat(s.length));
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function showAuthenticator(email: string, secret: string, codes: string[], uri: string) {
  console.log("\n1) Open Google Authenticator, Microsoft Authenticator or 1Password and scan this QR code:\n");
  console.log(await QRCode.toString(uri, { type: "terminal", small: true }));
  console.log(`   Or enter this key manually: ${secret.match(/.{1,4}/g)!.join(" ")}  (account: ${email})\n`);
  console.log("2) Save these one-time RECOVERY CODES somewhere safe and offline.");
  console.log("   Each one lets you sign in once if you lose your phone:\n");
  for (let i = 0; i < codes.length; i += 2) console.log(`   ${codes[i]}    ${codes[i + 1] ?? ""}`);
  console.log("");
}

async function confirmCode(secret: string) {
  const { verifyTotp } = await import("../src/lib/server/totp");
  if (process.env.ADMIN_SKIP_CONFIRM === "1") return;
  for (let i = 0; i < 3; i++) {
    const code = await ask("3) Enter the 6-digit code your app shows now, to confirm: ");
    if (verifyTotp(code, secret, null) !== null) return;
    console.log("   That code didn't match — check the time on your phone and try again.");
  }
  throw new Error("Could not confirm the authenticator. Nothing was saved.");
}

async function main() {
  if (cmd === "keygen") {
    console.log(`DATA_ENCRYPTION_KEY=${randomBytes(32).toString("base64")}`);
    console.log("\nStore it in Vercel → Settings → Environment Variables (and .env.local for local use).");
    console.log("Keep a secure copy: if this key is lost, stored booking details can't be decrypted.");
    return;
  }

  const { sql } = await import("../src/lib/server/db");
  const db = sql();
  try {
    if (cmd === "migrate") {
      const { migrate } = await import("../src/lib/server/migrate");
      await migrate(db);
      console.log("Database is up to date.");
      return;
    }

    if (cmd === "seed") {
      const { defaultContent } = await import("../src/content/defaults");
      const { contentKeys, contentSchemas } = await import("../src/content/schema");
      let added = 0;
      for (const key of contentKeys) {
        const data = contentSchemas[key].parse(defaultContent[key]);
        const rows = await db`insert into content_sections (key, data) values (${key}, ${db.json(data as never)})
          on conflict (key) do nothing returning key`;
        added += rows.length;
      }
      console.log(`Seeded ${added} section(s). Existing sections were left untouched.`);
      return;
    }

    const { encrypt, hashPassword, keyedHash, passwordProblem } = await import("../src/lib/server/crypto");
    const { generateRecoveryCodes, generateTotpSecret, normaliseRecoveryCode, totpUri } = await import("../src/lib/server/totp");
    const newSecondFactor = () => {
      const secret = generateTotpSecret();
      const codes = generateRecoveryCodes();
      return { secret, codes, hashed: codes.map((c) => keyedHash("recovery", normaliseRecoveryCode(c))) };
    };

    if (cmd === "create") {
      const [existing] = await db<{ email: string }[]>`select email from admins limit 1`;
      if (existing) {
        console.error(`An owner account already exists (${existing.email}). This site allows only one admin.`);
        console.error("Use admin:reset-2fa, or change the password from the Security page.");
        process.exitCode = 1;
        return;
      }
      const email = (process.env.ADMIN_EMAIL ?? (await ask("Owner email: "))).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error("That email doesn't look right.");
      let password = process.env.ADMIN_PASSWORD ?? "";
      if (!password) {
        console.log("Password: at least 12 characters, mixing upper/lower case, numbers or symbols.");
        password = await ask("Password: ", true);
        if ((await ask("Repeat password: ", true)) !== password) throw new Error("Passwords didn't match.");
      }
      const problem = passwordProblem(password, email);
      if (problem) throw new Error(problem);

      const f = newSecondFactor();
      await showAuthenticator(email, f.secret, f.codes, totpUri(f.secret, email));
      await confirmCode(f.secret);
      await db`insert into admins (email, password_hash, totp_secret_enc, recovery_codes)
        values (${email}, ${await hashPassword(password)}, ${encrypt(f.secret, "totp")}, ${db.json(f.hashed)})`;
      await db`insert into audit_log (action, detail) values ('admin.created', ${db.json({ via: "cli" })})`;
      console.log("\nOwner account created. Sign in at /admin/login");
      return;
    }

    if (cmd === "reset-2fa") {
      const [admin] = await db<{ id: string; email: string }[]>`select id, email from admins limit 1`;
      if (!admin) throw new Error("No owner account yet. Run admin:create first.");
      const f = newSecondFactor();
      await showAuthenticator(admin.email, f.secret, f.codes, totpUri(f.secret, admin.email));
      await confirmCode(f.secret);
      await db`update admins set totp_secret_enc = ${encrypt(f.secret, "totp")}, totp_last_step = null,
        recovery_codes = ${db.json(f.hashed)}, failed_attempts = 0, locked_until = null where id = ${admin.id}`;
      await db`delete from admin_sessions where admin_id = ${admin.id}`;
      await db`insert into audit_log (admin_id, action, detail) values (${admin.id}, 'admin.2fa_reset', ${db.json({ via: "cli" })})`;
      console.log("\nNew authenticator saved. All devices were signed out; the old app entry and codes no longer work.");
      return;
    }

    if (cmd === "unlock") {
      await db`update admins set failed_attempts = 0, locked_until = null`;
      await db`delete from rate_limits where key like 'login:%'`;
      console.log("Sign-in lock-out cleared.");
      return;
    }

    console.log("Commands: keygen | migrate | seed | create | reset-2fa | unlock");
  } finally {
    await db.end({ timeout: 5 });
  }
}

main().catch((e) => {
  console.error(`\nError: ${(e as Error).message}`);
  process.exit(1);
});
