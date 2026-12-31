import { it, expect } from "vitest";
import { minHeight, maxHeight } from "./dive";
import { createSwimmer, advanceSwimmer, type SwimInput } from "./propulsion";

function simulate(fps = 60) {
    const s = createSwimmer();
    function run(seconds: number, input: Partial<SwimInput> = {}) {
        const keys = { forward: false, pressed: false, brake: false, ...input };
        for (let i = 0; i < seconds * fps; i++)
            advanceSwimmer(s, keys, 1 / fps);
    }
    return { s, run };
}
it("buffers a tap, paddles from rest and yields to braking", () => {
    const { s, run } = simulate();
    const d = s.turn.dive;
    run(0.5, { pitchPress: -1 });
    expect(d.pitch).toBeLessThan(0);
    expect(d.pitch).toBeGreaterThan(-0.08);
    run(4, { down: true });
    expect(s.speed).toBeCloseTo(0.55);
    expect(s.stroke.tailProgress).toBeGreaterThan(0);
    expect(d.pitch).toBeCloseTo(-Math.PI / 4, 2);
    expect(d.cameraPitch).toBeGreaterThan(d.pitch);
    expect(d.cameraPitch).toBeLessThan(-0.4);
    run(4, { brake: true, down: true });
    expect(s.speed).toBe(0);
    expect(d.pitch).toBe(0);
    const height = d.height;
    run(1, { up: true, down: true });
    expect(d.height).toBe(height);
});
it("glides through a diving turn, levels at the new depth and repeats across frame rates", () => {
    const states = [30, 60, 120].map((fps) => {
        const { s, run } = simulate(fps);
        run(5, { forward: true });
        const speed = s.speed;
        run(2, { down: true, left: true });
        expect(s.speed).toBeLessThan(speed);
        expect(s.turn.heading).toBeGreaterThan(0);
        const d = s.turn.dive;
        const height = d.height;
        expect(height).toBeLessThan(0);
        run(3);
        expect(d.height).toBeLessThan(height);
        expect(d.pitch).toBe(0);
        return s.turn;
    });
    expect(states[0]).toEqual(states[1]);
    expect(states[1]).toEqual(states[2]);
});
it("approaches both limits gently and can immediately leave them", () => {
    const { s, run } = simulate();
    const d = s.turn.dive;
    for (const down of [true, false]) {
        run(3.5, { forward: true, down, up: !down });
        expect(d.pitch).toBeCloseTo(
            down ? -Math.PI / 4 : (35 * Math.PI) / 180,
            2,
        );
        run(40, { forward: true, down, up: !down });
        expect(d.height).toBeCloseTo(down ? minHeight : maxHeight);
        expect(Math.abs(d.pitch)).toBeLessThan(0.001);
        expect(s.speed).toBeGreaterThan(3);
    }
});
