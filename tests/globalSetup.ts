// tests/globalSetup.ts
// Runs ONCE before all test suites — good place for DB migrations etc.
export async function setup() {
  // Example: run prisma migrate reset on a test database
  // process.env.DATABASE_URL = process.env.TEST_DATABASE_URL!;
  console.log("🧪 Global test setup complete");
}

export async function teardown() {
  console.log("🧹 Global test teardown complete");
}
