/**
 * Vitest global setup — runs before every test file.
 *
 * SECURITY: tests must NEVER touch a cloud database. The local repository
 * .env (used by `pnpm dev` via dotenv-cli) points at a managed cloud
 * Postgres; vitest does not load it, but a shell-exported DATABASE_URL
 * could still leak in. Pin the URL unconditionally to the local
 * docker-compose postgres (packages/api/docker-compose.yml) so test runs
 * are deterministic and local-only, and abort rather than ever connect to
 * a cloud host if that pin is ever changed.
 */
const LOCAL_TEST_DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/pcp_cloud'

process.env.DATABASE_URL = LOCAL_TEST_DATABASE_URL

if (/neon\.tech|amazonaws|azure\.com|supabase|render\.com|heroku/i.test(process.env.DATABASE_URL)) {
  throw new Error(
    'Test DATABASE_URL points at a cloud database host. Tests are pinned to the ' +
      'local docker-compose postgres; refusing to run. See src/__tests__/setup.ts.'
  )
}
