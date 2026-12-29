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
