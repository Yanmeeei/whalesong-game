import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173";
export default defineConfig({
    testDir: "tests",
    use: {
        baseURL,
        channel: process.env.PW_CHANNEL,
        launchOptions: { args: ["--enable-unsafe-swiftshader"] },
        trace: "retain-on-failure",
    },
    webServer: {
        command: "pnpm preview --host 127.0.0.1 --port 4173 --strictPort",
        url: baseURL,
    },
});
