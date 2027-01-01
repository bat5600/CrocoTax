import { GenericContainer, Wait } from "testcontainers";

// Cold image pulls and migrations can exceed Vitest's default 10 s hook limit.
// Only the integration setup gets this budget. Assertion timeouts stay unchanged.
export const POSTGRES_SETUP_TIMEOUT = 180_000;

export async function startTestDatabase() {
  const container = await new GenericContainer("postgres:15")
    .withEnvironment({
      POSTGRES_USER: "croco",
      POSTGRES_PASSWORD: "croco",
      POSTGRES_DB: "croco"
    })
    .withExposedPorts(5432)
    // The image first starts a socket-only server for initialization. Require TCP
    // readiness on the final server before handing the database to migrations.
    .withWaitStrategy(Wait.forSuccessfulCommand("pg_isready -h 127.0.0.1 -U croco -d croco"))
    .withStartupTimeout(120_000)
    .start();

  const host = container.getHost();
  const port = container.getMappedPort(5432);
  process.env.DATABASE_URL = `postgresql://croco:croco@${host}:${port}/croco`;
  return container;
}
