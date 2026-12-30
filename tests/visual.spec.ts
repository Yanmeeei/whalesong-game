import { test, expect } from "@playwright/test";
import { compareFrames } from "./visual";

test("detects frame differences, ignores slight color noise and reports resizing", async ({
    page,
}) => {
    await page.setViewportSize({ width: 20, height: 20 });
    await page.setContent("<body style='margin:0;background:black'></body>");
    const baseline = await page.screenshot();
    await page.setContent(
        "<body style='margin:0;background:#080808'><div style='width:10px;height:10px;background:white'></div></body>",
    );
    const changed = await compareFrames(
        page,
        baseline,
        await page.screenshot(),
    );
    expect(changed.changed).toBe(100);
    expect(changed.diff).toBeTruthy();
    expect(changed.resized).toBe(false);
    await page.setViewportSize({ width: 20, height: 19 });
    expect(
        (await compareFrames(page, baseline, await page.screenshot())).resized,
    ).toBe(true);
});
