import { readFile, writeFile } from "node:fs/promises";
import type { Page, TestInfo } from "@playwright/test";

// Decode with the same browser that captured the scene. A size change is
// visible in the report even when the new frame has fewer pixels.
export async function compareFrames(
    page: Page,
    baseline: Buffer,
    actual: Buffer,
): Promise<{
    changed: number;
    total: number;
    resized: boolean;
    diff: string;
}> {
    return page.evaluate(
        async ([before, after]) => {
            async function decode(source: string) {
                const image = new Image();
                image.src = "data:image/png;base64," + source;
                await image.decode();
                return image;
            }
            const a = await decode(before);
            const b = await decode(after);
            const canvas = document.createElement("canvas");
            const w = (canvas.width = Math.max(a.width, b.width));
            const h = (canvas.height = Math.max(a.height, b.height));
            const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
            function pixels(image: HTMLImageElement) {
                ctx.clearRect(0, 0, w, h);
                ctx.drawImage(image, 0, 0);
                return ctx.getImageData(0, 0, w, h);
            }
            const reference = pixels(a).data;
            const current = pixels(b);
            const data = current.data;
            let changed = 0;
            for (let i = 0; i < data.length; i += 4) {
                let different = false;
                for (let j = i; j < i + 4; j++) {
                    if (Math.abs(data[j]! - reference[j]!) > 16)
                        different = true;
                }
                if (different) {
                    changed++;
                    data[i] = 255;
                    data[i + 1] = 40;
                    data[i + 2] = 120;
                    data[i + 3] = 255;
                }
            }
            ctx.putImageData(current, 0, 0);
            return {
                changed,
                total: w * h,
                resized: a.width !== b.width || a.height !== b.height,
                diff: changed ? canvas.toDataURL().split(",")[1]! : "",
            };
        },
        [baseline.toString("base64"), actual.toString("base64")] as const,
    );
}

export async function captureFrame(
    page: Page,
    info: TestInfo,
    name: string,
): Promise<void> {
    const actual = await page.screenshot({
        path: info.outputPath(name + ".png"),
    });
    const baseline = await readFile(
        "tests/visual/m02/" + name.replaceAll("-", "_") + ".png",
    );
    const { diff, ...counts } = await compareFrames(page, baseline, actual);
    const review = counts.resized || counts.changed / counts.total > 0.001;
    await writeFile(
        info.outputPath(name + ".json"),
        JSON.stringify({
            ...counts,
            review,
            browser: page.context().browser()?.version(),
        }) + "\n",
    );
    if (diff)
        await writeFile(
            info.outputPath(name + "-diff.png"),
            Buffer.from(diff, "base64"),
        );
    if (review) {
        await writeFile(info.outputPath(name + "-baseline.png"), baseline);
        const message = `Review ${name}: ${counts.changed}/${counts.total} pixels changed. See browser-results.`;
        console.warn(
            process.env.GITHUB_ACTIONS ? "::warning::" + message : message,
        );
    }
}
