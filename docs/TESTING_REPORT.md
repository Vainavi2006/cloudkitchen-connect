# Tests
December 30 security revision: 22/22 backend integration and defensive regression tests, 23/23 browser checks using a disposable synthetic database, TypeScript/Vite compile and build, and npm audit (0 reported known advisories, 411 dependency entries).

Run backend tests only with a separately created database named cloudkitchen_test or cloudkitchen_test_<suffix>. Apply Prisma migrations to the test database, never to actual customer data. The browser suite requires a fixture server at http://localhost:4102 and BROWSER_TEST_BASE=http://localhost:4102. Provider exchanges are mocked. Public preview commerce remains disabled.
