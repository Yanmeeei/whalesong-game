import { it, expect } from "vitest";
import { PerspectiveCamera, Mesh, Vector3 } from "three";
import { follow } from "./follow";
import { createWhale } from "./whale";
import {
    createSwimmer,
    advanceSwimmer,
    type SwimInput,
    type Swimmer,
} from "./propulsion";

function run(s: Swimmer, seconds: number, input: Partial<SwimInput> = {}) {
    advanceSwimmer(
        s,
        { forward: false, brake: false, pressed: false, ...input },
        seconds,
    );
}

it("banks inward, leads with the nose and keeps the whale above the reef and in view", () => {
    const whale = createWhale();
    const point = new Vector3();
    let lowerEdge = 0;
    let horizontal = 0,
        vertical = 0,
        bottom = Infinity;
    for (const aspect of [0.5, 0.98, 16 / 9]) {
        const camera = new PerspectiveCamera(55, aspect, 0.1, 100);
        for (const lean of [-1, 0, 1]) {
            follow(camera, whale.body.position, 2 - lean * 0.14);
            camera.updateMatrixWorld();
            expect(camera.matrixWorld.elements[1]).toBeCloseTo(0);
            whale.body.rotation.y = 2;
            for (let i = 0; i < 16; i++) {
                whale.pose(i / 4, 1, i % 2, {
                    lean,
                    shoulder: lean,
                    tail: lean,
                    phase: i / 4,
                });
                expect(whale.body.rotation.z).toBeCloseTo(
                    (lean * Math.PI * 25) / 180,
                );
                expect(
                    whale.body.children[0]!.rotation.y * lean,
                ).toBeGreaterThanOrEqual(0);
                expect(
                    whale.body.children.at(-1)!.rotation.y * lean,
                ).toBeLessThanOrEqual(0);
                whale.body.updateMatrixWorld();
                whale.body.traverse((obj) => {
                    if (!(obj instanceof Mesh)) return;
                    for (let j = 0; j < 8; j++) {
                        point
                            .set(
                                (j & 1) - 0.5,
                                ((j >> 1) & 1) - 0.5,
                                ((j >> 2) & 1) - 0.5,
                            )
                            .applyMatrix4(obj.matrixWorld);
                        bottom = Math.min(bottom, point.y);
                        point.project(camera);
                        lowerEdge = Math.max(lowerEdge, -point.y);
                        horizontal = Math.max(horizontal, Math.abs(point.x));
                        vertical = Math.max(vertical, Math.abs(point.y));
                    }
                });
            }
        }
    }
    whale.dispose();
    expect(bottom).toBeGreaterThan(-3);
    expect(horizontal).toBeLessThan(1);
    expect(vertical).toBeLessThan(1);
    expect(lowerEdge).toBeLessThan(0.73);
});

it("takes 12–16 seconds to reverse at cruise, then settles on the new course", () => {
    const s = createSwimmer();
    run(s, 12, { forward: true });
    run(s, 12, { forward: true, left: true });
    expect(s.turn.heading).toBeLessThan(Math.PI);
    expect(s.turn.cameraHeading).toBeLessThan(s.turn.heading);
    run(s, 4, { forward: true, left: true });
    expect(s.turn.heading).toBeGreaterThan(Math.PI);
    run(s, 1);
    const heading = s.turn.heading;
    run(s, 3);
    expect(s.turn.heading).toBe(heading);
    expect(s.turn.cameraHeading).toBeCloseTo(heading, 3);
    expect(s.turn.lean).toBe(0);
});

it("paddles a tight arc from rest but can stop while holding a turn", () => {
    const s = createSwimmer();
    run(s, 6, { right: true });
    expect(s.turn.x).toBeGreaterThan(0.5);
    expect(s.turn.z).toBeLessThan(-1);
    expect(s.stroke.tailProgress).toBeCloseTo(0.42);
    run(s, 2, { right: true, brake: true });
    const { heading } = s.turn;
    run(s, 2, { right: true, brake: true });
    expect(s.speed).toBe(0);
    expect(s.turn.lean).toBe(0);
    expect(s.turn.heading).toBe(heading);
});

it("corrects course on a short tap, cancels opposite keys and glides without extra thrust", () => {
    const s = createSwimmer();
    run(s, 12, { forward: true });
    const control = createSwimmer();
    run(control, 12, { forward: true });
    run(s, 1, { turnPress: 1 });
    expect(s.turn.heading).toBeGreaterThan(0);
    expect(s.turn.heading).toBeLessThan(0.02);
    const { heading } = s.turn;
    run(s, 1, { left: true, right: true });
    expect(s.turn.heading).toBe(heading);
    run(s, 5, { right: true });
    run(control, 7);
    expect(s.turn.heading).toBeLessThan(-0.5);
    expect(s.distance).toBe(control.distance);
    expect(s.stroke.tailProgress).toBe(0);
});

it("delays the tail through a reversal, then settles exactly back to neutral", () => {
    const s = createSwimmer();
    run(s, 0.5, { left: true });
    expect(s.turn.shoulder).toBeLessThan(s.turn.lean);
    expect(s.turn.tail).toBeLessThan(s.turn.shoulder);
    expect(s.turn.tail).toBeGreaterThan(0);
    run(s, 2, { left: true });
    run(s, 1.5, { right: true });
    expect(s.turn.lean).toBeLessThan(0);
    expect(s.turn.tail).toBeGreaterThan(0);
    run(s, 4);
    expect([s.turn.lean, s.turn.shoulder, s.turn.tail, s.turn.phase]).toEqual([
        0, 0, 0, 0,
    ]);
});

it("trims both fins and flexes the tail during a steady unpowered turn", () => {
    const whale = createWhale();
    const s = createSwimmer();
    run(s, 12, { forward: true });
    run(s, 2, { left: true });
    const tail = whale.body.children.at(-1)!;
    const fins = whale.body.children[7]!.children.slice(-2);
    const sample = () => {
        expect(s.stroke.tailProgress).toBe(0);
        expect(s.turn.lean).toBe(1);
        whale.pose(s.stroke.waveSeconds, 0, 0, s.turn);
        return [
            tail.position.x,
            tail.position.y,
            ...fins.map((fin) => fin.rotation.y),
        ];
    };
    const frames = Array.from({ length: 49 }, () => {
        run(s, 0.1, { left: true });
        return sample();
    });
    for (const [index, minTravel] of [0.3, 0.2, 0.12, 0.12].entries()) {
        const values = frames.map((frame) => frame[index]!);
        expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(
            minTravel,
        );
        for (let i = 1; i < values.length; i++)
            expect(Math.abs(values[i]! - values[i - 1]!)).toBeLessThan(0.04);
    }
    whale.pose(0, 0, 1, s.turn);
    for (const fin of fins) {
        expect(fin.rotation.x).toBeCloseTo(0.58);
        expect(fin.rotation.y).toBeCloseTo(0);
    }
    whale.dispose();
});
