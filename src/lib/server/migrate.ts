import "server-only";
import type postgres from "postgres";

/**
 * Database schema. Safe to run repeatedly (`npm run db:migrate`).
 * Client personal data lives only inside `bookings.payload_enc` (AES-256-GCM).
 */
const statements = [
  `create table if not exists admins (
    id uuid primary key default gen_random_uuid(),
    email text not null unique,
    password_hash text not null,
    totp_secret_enc text not null,
    totp_last_step bigint,
    recovery_codes jsonb not null default '[]'::jsonb,
    failed_attempts integer not null default 0,
    locked_until timestamptz,
    password_changed_at timestamptz not null default now(),
    last_login_at timestamptz,
    created_at timestamptz not null default now()
  )`,
  `create table if not exists admin_sessions (
    token_hash text primary key,
    admin_id uuid not null references admins(id) on delete cascade,
    created_at timestamptz not null default now(),
    last_seen_at timestamptz not null default now(),
    expires_at timestamptz not null,
    ip_hash text,
    user_agent text
  )`,
  `create index if not exists admin_sessions_admin_idx on admin_sessions(admin_id)`,
  `create table if not exists content_sections (
    key text primary key,
    data jsonb not null,
    updated_at timestamptz not null default now(),
    updated_by uuid references admins(id) on delete set null
  )`,
  `create table if not exists bookings (
    id uuid primary key default gen_random_uuid(),
    reference text not null unique,
    status text not null default 'new' check (status in ('new','confirmed','completed','cancelled')),
    service_id text not null,
    stylist_id text not null,
    appointment_date date not null,
    appointment_time text not null,
    payload_enc text not null,
    admin_note_enc text,
    ip_hash text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )`,
  `create index if not exists bookings_created_idx on bookings(created_at desc)`,
  `create index if not exists bookings_status_idx on bookings(status)`,
  `create table if not exists rate_limits (
    key text primary key,
    count integer not null,
    reset_at timestamptz not null
  )`,
  `create table if not exists audit_log (
    id bigserial primary key,
    at timestamptz not null default now(),
    admin_id uuid references admins(id) on delete set null,
    action text not null,
    detail jsonb not null default '{}'::jsonb,
    ip_hash text
  )`,
  `create index if not exists audit_log_at_idx on audit_log(at desc)`,
  // Website images as WebP, one row per stored width (see media.ts).
  `create table if not exists media (
    id text primary key,
    width integer not null,
    height integer not null,
    created_at timestamptz not null default now()
  )`,
  `create table if not exists media_files (
    media_id text not null references media(id) on delete cascade,
    width integer not null,
    data bytea not null,
    primary key (media_id, width)
  )`,
  // Reviews sent in by clients. Nothing is public until the owner approves it.
  `create table if not exists reviews (
    id uuid primary key default gen_random_uuid(),
    status text not null default 'pending' check (status in ('pending','approved','hidden')),
    name text not null,
    service text not null default '',
    rating smallint not null check (rating between 1 and 5),
    quote text not null,
    consent_at timestamptz not null default now(),
    ip_hash text,
    created_at timestamptz not null default now(),
    decided_at timestamptz
  )`,
  `create index if not exists reviews_status_idx on reviews(status, created_at desc)`,
  // The photos stay in this private table; approving a review publishes a copy
  // to `media`, and media_id is only set while that copy is public.
  `create table if not exists review_photos (
    id uuid primary key default gen_random_uuid(),
    review_id uuid not null references reviews(id) on delete cascade,
    kind text not null check (kind in ('before','after')),
    position smallint not null default 0,
    data bytea not null,
    media_id text references media(id) on delete set null
  )`,
  `create index if not exists review_photos_review_idx on review_photos(review_id)`,
];

export async function migrate(db: postgres.Sql) {
  for (const s of statements) await db.unsafe(s);
}
