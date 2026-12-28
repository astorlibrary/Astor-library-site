// A real Postgres, in memory, with the parts of Supabase the migrations rely on:
// the auth schema, its roles and auth.uid(). Every migration in the repository
// is applied in order, so the tests run the SQL that production will run.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const migrations = new URL('../../supabase/migrations/', import.meta.url);

export const BILLING_SECRET = 'test-billing-secret-0123456789abcdef0123456789abcdef';

// The migrations are run once for each test file; every test gets its own copy
// of the finished, empty database.
let prepared;
async function prepare() {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users (
      id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz default now(),
      raw_user_meta_data jsonb default '{}'::jsonb, created_at timestamptz default now(), updated_at timestamptz default now());
    create function auth.jwt() returns jsonb language sql stable as
      $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on all functions in schema auth to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
  for (const file of fs.readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()) {
    try { await db.exec(fs.readFileSync(new URL(file, migrations), 'utf8')); }
    catch (error) { throw new Error(`${file}: ${error.message}`); }
  }
  await db.query('insert into private.billing_secrets (name, secret_sha256) values ($1, decode($2, $3))',
    ['worker', createHash('sha256').update(BILLING_SECRET).digest('hex'), 'hex']);
  const copy = await db.dumpDataDir('none');
  await db.close();
  return copy;
}

export async function createProDatabase() {
  const db = new PGlite({ loadDataDir: await (prepared ??= prepare()) });

  // Runs a call the way PostgREST does: a transaction, the caller's role and claims.
  let queue = Promise.resolve();
  const as = (role, claims, sql, values = []) => {
    const run = queue.then(() => db.transaction(async tx => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims || {})]);
      await tx.exec(`set local role ${role}`);
      return tx.query(sql, values);
    }));
    queue = run.catch(() => {});
    return run;
  };
  const rpc = async (role, claims, name, args = {}) => {
    const keys = Object.keys(args);
    const values = keys.map(key => args[key] !== null && typeof args[key] === 'object' ? JSON.stringify(args[key]) : args[key]);
    const result = await as(role, claims, `select public.${name}(${keys.map((key, i) => `${key} => $${i + 1}`).join(', ')}) as value`, values);
    return result.rows[0].value;
  };
  return {
    db, as, rpc,
    async addUser(email) {
      const { rows } = await db.query('insert into auth.users (email) values ($1) returning id', [email]);
      return rows[0].id;
    },
    asReader: (id, name, args) => rpc('authenticated', { sub: id, role: 'authenticated', aal: 'aal1' }, name, args),
    asWorker: (name, args) => rpc('anon', { role: 'anon' }, name, { p_secret: BILLING_SECRET, ...args })
  };
}
