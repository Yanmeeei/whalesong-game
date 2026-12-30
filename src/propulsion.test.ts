import { it, expect } from "vitest";
import {
    advanceSwimmer,
    createSwimmer,
    stepSwimmer,
    stepSeconds,
    type Swimmer,
} from "./propulsion";
import { beatSeconds } from "./swim";
function run(
    s: Swimmer,
    seconds: number,
    forward = false,
    brake = false,
    press = false,
) {
    for (let i = 0; i < Math.round(seconds / stepSeconds); i++)
        stepSwimmer(s, { forward, brake, pressed: i === 0 && press });
}
it("completes one beat on a brief tap then coasts with a relaxed tail", () => {
    const s = createSwimmer();
    run(s, beatSeconds, false, false, true);
    expect(s.phaseStep).toBe(0);
    expect(s.effort).toBe(1);
    const { speed, distance } = s;
    run(s, 1);
    expect(s.speed).toBeLessThan(speed);
    expect(s.distance).toBeGreaterThan(distance);
    expect(s.effort).toBe(0);
    run(s, 20);
    expect(s.speed).toBe(0);
});
it("buffers a single follow-up and gives braking priority even at rest", () => {
    const s = createSwimmer();
    run(s, 1, true, false, true);
    run(s, 1, false, false, true);
    run(s, 3, false, false, true);
    expect(s.committedSteps * stepSeconds).toBe(3);
    run(s, 3, true, true, true);
    expect(s.speed).toBe(0);
    expect(s.committedSteps).toBe(0);
    expect(s.queued).toBe(false);
    const stopped = s.distance;
    run(s, 2, false, true);
    expect(s.distance).toBe(stopped);
});
it("builds speed, glides one to two body lengths and stops much sooner on S", () => {
    const s = createSwimmer();
    run(s, 4, true, false, true);
    const first = s.speed;
    run(s, 8, true);
    expect(s.speed).toBeGreaterThan(first * 1.7);
    const braking = structuredClone(s);
    const cruise = s.distance;
    run(braking, 2, false, true);
    expect(braking.speed).toBe(0);
    expect(braking.distance - cruise).toBeLessThan(4);
    run(s, 8);
    expect(s.speed).toBeGreaterThan(0);
    run(s, 7);
    expect(s.speed).toBe(0);
    expect(s.distance - cruise).toBeGreaterThan(13);
    expect(s.distance - cruise).toBeLessThan(26);
});
it("reproduces ten seconds of thrust and glide at 30, 60 and 120 FPS", () => {
    const distances = [30, 60, 120].map((fps) => {
        const s = createSwimmer();
        for (let i = 0; i < fps * 10; i++)
            advanceSwimmer(
                s,
                { forward: i < fps * 7, brake: false, pressed: i === 0 },
                1 / fps,
            );
        return s.distance;
    });
    expect(Math.max(...distances) - Math.min(...distances)).toBeLessThan(0.13);
});
