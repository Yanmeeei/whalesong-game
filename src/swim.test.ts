import { expect, it } from "vitest";
import { advance } from "./motion";
import { beatSeconds, durationSeconds, spineHeight, swimDepth } from "./swim";
import { createWhale } from "./whale";

it("travels fifteen units in three beats at common refresh rates", () => {
    expect(durationSeconds).toBe(3 * beatSeconds);
    for (const fps of [30, 60, 120]) {
        let time = 0;
        for (let i = 0; i < durationSeconds * fps; i++)
            time = advance(time, 1 / fps, false);
        expect(swimDepth(time)).toBeCloseTo(swimDepth(0) - 15);
        expect(spineHeight(5.5, time)).toBeCloseTo(spineHeight(5.5, 0));
    }
    expect(swimDepth(20)).toBe(swimDepth(durationSeconds));
});

it("keeps head motion small as the stroke travels aft, and resets the pose", () => {
    const whale = createWhale();
    const head = whale.body.children[0]!;
    const tail = whale.body.children.at(-1)!;
    whale.pose(0);
    const start = tail.position.clone();
    expect(start.y).toBeLessThan(-0.7);
    whale.pose(1);
    expect(spineHeight(1, 1)).toBeGreaterThan(0);
    expect(tail.position.y).toBeLessThan(0);
    whale.pose(2.5);
    expect(head.position.y).toBeGreaterThan(0);
    expect(tail.position.y).toBeGreaterThan(1);
    whale.pose(0);
    expect(tail.position).toEqual(start);
    expect(whale.body.position.z).toBe(swimDepth(0));
    whale.dispose();
});

it("moves the forebody gently with the fluke root over a full stroke", () => {
    const whale = createWhale();
    const head = whale.body.children[0]!;
    const shoulder = whale.body.children[7]!;
    const tail = whale.body.children.at(-1)!;
    const heights: number[] = [];
    for (let frame = 0; frame <= 240; frame++) {
        whale.pose(frame / 60);
        heights.push(head.position.y);
        expect(Math.abs(shoulder.position.y)).toBeLessThanOrEqual(
            Math.abs(head.position.y),
        );
        expect(head.position.y * tail.position.y).toBeGreaterThanOrEqual(0);
    }
    const travel = Math.max(...heights) - Math.min(...heights);
    expect(travel).toBeGreaterThan(0.35);
    expect(travel).toBeLessThan(0.48);
    expect(heights.at(-1)).toBeCloseTo(heights[0]!);
    whale.pose(0);
    expect(head.position.y).toBe(heights[0]);
    whale.dispose();
});
