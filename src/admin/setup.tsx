import "server-only";

/** True when the database and encryption key needed by the admin panel are configured. */
export function adminReady() {
  const key = process.env.DATA_ENCRYPTION_KEY;
  return Boolean(process.env.DATABASE_URL) && Boolean(key) && Buffer.from(key ?? "", "base64").length === 32;
}

export function SetupNotice() {
  const missing = [
    !process.env.DATABASE_URL && "DATABASE_URL (Postgres connection string)",
    !(process.env.DATA_ENCRYPTION_KEY && Buffer.from(process.env.DATA_ENCRYPTION_KEY, "base64").length === 32) &&
      "DATA_ENCRYPTION_KEY (32 random bytes, base64 - run npm run keygen)",
  ].filter(Boolean) as string[];
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16">
      <p className="eyebrow text-gold">Admin setup</p>
      <h1 className="display mt-4 text-5xl">The admin panel isn&apos;t connected yet.</h1>
      <p className="mt-6 text-lilac">Add these environment variables to the project, then redeploy:</p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-starlight">
        {missing.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-haze">
        Then run <code className="rounded bg-cosmos px-1.5 py-0.5">npm run db:migrate</code> and{" "}
        <code className="rounded bg-cosmos px-1.5 py-0.5">npm run admin:create</code>. Full steps are in ADMIN.md.
      </p>
    </main>
  );
}
