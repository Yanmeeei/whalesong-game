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
    await canvas.screenshot({ path: info.outputPath("portrait.png") });
    expect(errors).toEqual([]);
});

test("finishes a pass and replays from the reef", async ({ page }, info) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const canvas = page.locator("canvas");
    const pause = page.getByRole("button", { name: "Pause" });
    await expect(pause).toBeVisible();
    await page.waitForTimeout(1900);
    await canvas.screenshot({ path: info.outputPath("stroke.png") });
    const replay = page.getByRole("button", { name: "Replay" });
    await expect(replay).toBeVisible({ timeout: 70000 });
    const water = () =>
        page.screenshot({ clip: { x: 0, y: 110, width: 1280, height: 610 } });
    const finish = await water();
    await canvas.screenshot({
        path: info.outputPath("finish.png"),
    });
    expect((await water()).equals(finish)).toBe(true);
    await replay.click();
    await pause.click();
    await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
    const restart = await water();
    await canvas.screenshot({
        path: info.outputPath("restart.png"),
    });
    expect(restart.equals(finish)).toBe(false);
});
