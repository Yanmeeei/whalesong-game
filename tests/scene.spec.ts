import { captureFrame } from "./visual";
import { test, expect } from "@playwright/test";
test("renders the reef, pauses, resumes and resizes", async ({
    page,
}, info) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const canvas = page.locator("canvas");
    const resume = page.getByRole("button", { name: "Resume" });
    await expect(resume).toBeVisible();
    await canvas.screenshot({
        path: info.outputPath("reef.png"),
    });
    const ocean = () =>
        page.screenshot({ clip: { x: 40, y: 180, width: 960, height: 480 } });
    const first = await ocean();
    expect((await ocean()).equals(first)).toBe(true);
    await resume.click();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(resume).toBeVisible();
    const stopped = await ocean();
    expect(stopped.equals(first)).toBe(false);
    expect((await ocean()).equals(stopped)).toBe(true);
    await page.setViewportSize({ width: 390, height: 780 });
    await expect
        .poll(() =>
            canvas.evaluate((el) => [
                (el as HTMLCanvasElement).width,
                (el as HTMLCanvasElement).height,
            ]),
        )
        .toEqual([390, 780]);
    await page.getByRole("button", { name: "Reset" }).click();
    await captureFrame(page, info, "portrait");
    expect(errors).toEqual([]);
});

test("taps, holds, glides, brakes, pauses and resets without stuck input", async ({
    page,
}, info) => {
    // Hosted Chromium can spend over 90 seconds rendering these clock steps.
    // Only the wall-clock budget changes. Keep the simulated frames intact.
    test.setTimeout(process.env.GITHUB_ACTIONS === "true" ? 360_000 : 90_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const start = new Date("2026-01-01T00:00:00Z");
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 1000));
    await page.setViewportSize({ width: 960, height: 540 });
    await page.goto("/");
    const canvas = page.locator("canvas");
    const distance = async () =>
        Number(await canvas.getAttribute("data-distance"));
    const tick = async (n: number) => {
        for (let i = 0; i < n; i++) await page.clock.fastForward(100);
    };
    const frame = () =>
        page.screenshot({ clip: { x: 0, y: 100, width: 960, height: 370 } });
    const initial = await frame();
    await captureFrame(page, info, "neutral");
    await page.keyboard.press("w");
    await tick(3);
    await page.screenshot({ path: info.outputPath("start.png") });
    await tick(2);
    expect(await distance()).toBeGreaterThan(0.06);
    await page.screenshot({ path: info.outputPath("push.png") });
    await tick(6);
    expect(await distance()).toBeGreaterThan(0.4);
    await captureFrame(page, info, "downstroke");
    await tick(30);
    const tap = await distance();
    expect(tap).toBeGreaterThan(1);
    await tick(10);
    expect(await distance()).toBeGreaterThan(tap);
    await page.keyboard.down("s");
    await tick(13);
    const stopped = await distance();
    await tick(4);
    expect(await distance()).toBe(stopped);
    await page.keyboard.up("s");
    await page.keyboard.press("r");
    expect((await frame()).equals(initial)).toBe(true);
    await page.keyboard.down("w");
    await tick(120);
    await captureFrame(page, info, "cruise");
    await page.keyboard.up("w");
    const cruise = await distance();
    expect(cruise).toBeGreaterThan(tap * 3);
    await tick(8);
    await page.screenshot({ path: info.outputPath("release.png") });
    await tick(12);
    await captureFrame(page, info, "glide");
    expect(await distance()).toBeGreaterThan(cruise + 4);
    await page.getByRole("button", { name: "Pause" }).click();
    const paused = await distance();
    await tick(5);
    expect(await distance()).toBe(paused);
    await page.getByRole("button", { name: "Resume" }).click();
    await tick(3);
    expect(await distance()).toBeGreaterThan(paused);
    await page.keyboard.down("s");
    await tick(5);
    await page.screenshot({ path: info.outputPath("brake.png") });
    await tick(4);
    await captureFrame(page, info, "full-brake");
    await tick(12);
    const stop = await distance();
    await tick(5);
    expect(await distance()).toBe(stop);
    await page.keyboard.up("s");
    await tick(6);
    await page.screenshot({ path: info.outputPath("reopen.png") });
    await page.keyboard.down("w");
    await tick(60);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await tick(5);
    const drift = await distance();
    await tick(5);
    const after = await distance();
    await tick(5);
    expect(after).toBeGreaterThan(drift);
    expect((await distance()) - after).toBeLessThan(after - drift);
    await page.keyboard.up("w");
    await page.getByRole("button", { name: "Reset" }).click();
    expect(await distance()).toBe(0);
    expect((await frame()).equals(initial)).toBe(true);
    expect(errors).toEqual([]);
});

test("steers from rest, banks on a glide and releases steering on pause and reset", async ({
    page,
}, info) => {
    test.setTimeout(process.env.GITHUB_ACTIONS === "true" ? 180_000 : 90_000);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const start = new Date("2026-01-01T00:00:00Z");
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 1000));
    await page.setViewportSize({ width: 720, height: 405 });
    await page.goto("/");
    const canvas = page.locator("canvas");
    const heading = async () =>
        Number(await canvas.getAttribute("data-heading"));
    const tick = async (n: number) => {
        for (let i = 0; i < n; i++) await page.clock.fastForward(100);
    };
    await page.keyboard.down("d");
    await tick(8);
    await page.screenshot({ path: info.outputPath("enter-right.png") });
    await tick(22);
    expect(await heading()).toBeLessThan(-0.15);
    await captureFrame(page, info, "slow-right");
    await page.keyboard.press("r");
    await tick(5);
    expect(await heading()).toBe(0);
    await page.keyboard.up("d");
    await page.keyboard.down("w");
    await tick(80);
    await page.keyboard.up("w");
    await page.keyboard.down("a");
    await tick(20);
    await page.screenshot({ path: info.outputPath("trim-left.png") });
    await tick(15);
    expect(await heading()).toBeGreaterThan(0.45);
    await captureFrame(page, info, "glide-left");
    await page.getByRole("button", { name: "Pause" }).click();
    const angle = await heading();
    await tick(10);
    expect(await heading()).toBe(angle);
    await page.getByRole("button", { name: "Resume" }).click();
    await tick(10);
    const finalAngle = await heading();
    expect(finalAngle).toBeGreaterThan(angle);
    await tick(10);
    expect(await heading()).toBe(finalAngle);
    await page.keyboard.up("a");
});

test("dives into a gliding turn, rises, clears depth input and resets", async ({
    page,
}, info) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const start = new Date("2026-01-01T00:00:00Z");
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 1000));
    await page.setViewportSize({ width: 720, height: 405 });
    await page.goto("/");
    const canvas = page.locator("canvas");
    const value = async (key: string) =>
        Number(await canvas.getAttribute("data-" + key));
    const tick = async (n: number) => {
        for (let i = 0; i < n; i++) await page.clock.fastForward(100);
    };
    const initial = await page.screenshot();
    await page.keyboard.down("w");
    await tick(55);
    await page.keyboard.down("Shift");
    await tick(30);
    expect(await value("pitch")).toBeLessThan(-0.7);
    await page.screenshot({ path: info.outputPath("dive.png") });
    await page.keyboard.up("w");
    await page.keyboard.down("a");
    const depth = await value("height");
    await tick(19);
    expect(await value("height")).toBeLessThan(depth - 1);
    expect(await value("heading")).toBeGreaterThan(0);
    await page.screenshot({ path: info.outputPath("bank.png") });
    await page.keyboard.up("a");
    await page.keyboard.up("Shift");
    await page.getByRole("button", { name: "Pause" }).click();
    await page.getByRole("button", { name: "Resume" }).click();
    // Match the initial pointer position for the full-frame reset comparison.
    await page.mouse.move(0, 0);
    await page.keyboard.down("Space");
    await tick(55);
    expect(await value("pitch")).toBeGreaterThan(0.55);
    const low = await value("height");
    await tick(10);
    expect(await value("height")).toBeGreaterThan(low);
    await page.screenshot({ path: info.outputPath("rise.png") });
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await tick(32);
    expect(await value("pitch")).toBe(0);
    await page.keyboard.up("Space");
    await page.keyboard.down("Shift");
    await tick(10);
    await page.keyboard.press("r");
    await page.keyboard.up("Shift");
    expect(await value("height")).toBe(0);
    expect(await value("pitch")).toBe(0);
    expect(await value("distance")).toBe(0);
    expect((await page.screenshot()).equals(initial)).toBe(true);
    expect(errors).toEqual([]);
});

test("keeps the title compact during a small-window ascent", async ({
    page,
}, info) => {
    await page.setViewportSize({ width: 480, height: 490 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const start = new Date("2026-01-01T00:00:00Z");
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 1000));
    await page.goto("/");
    await page.keyboard.down("w");
    await page.keyboard.down("a");
    await page.keyboard.down("Space");
    for (let i = 0; i < 30; i++) await page.clock.fastForward(100);
    const header = await page.locator("header").boundingBox();
    expect(header!.x + header!.width).toBeLessThan(100);
    await page.screenshot({ path: info.outputPath("compact.png") });
});
