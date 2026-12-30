import { ease } from "./stroke";
import { expect, it } from "vitest";
import { createSwimmer, stepSeconds, stepSwimmer } from "./propulsion";
import { spineHeight } from "./swim";

function sample() {
    const state = createSwimmer();
    return (forward: boolean, brake = false) => {
        stepSwimmer(state, { forward, brake, pressed: false });
        const phase = state.stroke.waveSeconds;
        const amplitude = ease(state.stroke.tailProgress);
        return {
            height: spineHeight(5.5, phase) * amplitude,
            amplitude,
            fin: ease(state.stroke.finProgress),
        };
    };
}
it("builds the first downstroke gradually and preserves the cruise beat", () => {
    const tick = sample();
    const heights = Array.from({ length: 1440 }, () => tick(true).height);
    const first = heights.slice(0, 240);
    const minimum = (first.indexOf(Math.min(...first)) + 1) * stepSeconds;
    expect(minimum).toBeGreaterThanOrEqual(1);
    expect(minimum).toBeLessThanOrEqual(1.5);
    expect(Math.min(...first)).toBeLessThan(-0.9);
    expect(Math.abs(first[39]!)).toBeLessThan(0.35);
    for (let i = 960; i < 1440; i++)
        expect(heights[i]).toBeCloseTo(heights[i - 480]!, 5);
});
it("eases the flippers into braking and takes longer to reopen them", () => {
    const tick = sample();
    for (let i = 0; i < 960; i++) tick(true);
    const close = Array.from({ length: 120 }, () => tick(false, true).fin);
    expect(close[95]).toBeLessThan(1);
    expect(close[119]).toBe(1);
    const open = Array.from({ length: 180 }, () => tick(false).fin);
    expect(open[119]).toBeGreaterThan(0);
    expect(open[179]).toBe(0);
});
it("settles smoothly with or without braking", () => {
    for (const brake of [false, true]) {
        const tick = sample();
        for (let i = 0; i < 960; i++) tick(true);
        const coast = Array.from({ length: 240 }, () => tick(false, brake));
        expect(coast[179]!.amplitude).toBeGreaterThan(0);
        expect(coast[239]!.amplitude).toBe(0);
    }
});
it("resumes from the moving pose when braking interrupts a beat", () => {
    const tick = sample();
    for (let i = 0; i < 120; i++) tick(true);
    let before = tick(true);
    for (let i = 0; i < 360; i++) {
        const next = tick(i >= 100, i < 100);
        expect(Math.abs(next.height - before.height)).toBeLessThan(0.025);
        expect(Math.abs(next.fin - before.fin)).toBeLessThan(0.015);
        before = next;
    }
});
it("preserves the iteration one glide and stopping distances", () => {
    for (const brake of [false, true]) {
        const state = createSwimmer();
        for (let i = 0; i < 1440; i++)
            stepSwimmer(state, {
                forward: true,
                pressed: i === 0,
                brake: false,
            });
        const start = state.distance;
        let ticks = 0;
        while (state.speed > 0 && ticks < 1800) {
            stepSwimmer(state, { forward: false, pressed: false, brake });
            ticks++;
        }
        expect(ticks * stepSeconds).toBeCloseTo(brake ? 1.525 : 13.425, 5);
        expect(state.distance - start).toBeCloseTo(
            brake ? 2.629426728 : 18.160287799,
            6,
        );
    }
});

it("repeats the initial pose after a full release", () => {
    const tick = sample();
    const start = Array.from({ length: 120 }, () => tick(true).height);
    for (let i = 0; i < 210; i++) tick(false);
    expect(Array.from({ length: 120 }, () => tick(true).height)).toEqual(start);
});
