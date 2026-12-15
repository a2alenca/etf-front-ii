import { defineConfig } from "cypress";
import codeCoverageTask from "@cypress/code-coverage/task";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
    video: false,
    screenshotOnRunFailure: true,
    setupNodeEvents(on, config) {
      codeCoverageTask(on, config);
      return config;
    },
  },
  // Los handlers MSW agregan delays de 700 a 1000 ms. El timeout amplio evita
  // esperas fijas y permite que los should reintenten hasta que la UI cambie.
  defaultCommandTimeout: 10000,
  viewportWidth: 1280,
  viewportHeight: 800,
});
