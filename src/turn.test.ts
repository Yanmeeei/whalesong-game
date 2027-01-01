import { minHeight } from "./dive";
import { it, expect } from "vitest";
import { PerspectiveCamera, Mesh, Vector3 } from "three";
import { ease } from "./stroke";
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

function framing(whale: ReturnType<typeof createWhale>) {
    const point = new Vector3();
    let lowerEdge = 0;
    let upperEdge = 0;
    let horizontal = 0,
        vertical = 0,
        bottom = Infinity;
    let depth = 0;
    return {
        include(camera: PerspectiveCamera, clearance = 0) {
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
                    bottom = Math.min(bottom, point.y + clearance);
                    point.project(camera);
                    depth = Math.max(depth, Math.abs(point.z));
                    upperEdge = Math.max(upperEdge, point.y);
                    lowerEdge = Math.max(lowerEdge, -point.y);
                    horizontal = Math.max(horizontal, Math.abs(point.x));
                    vertical = Math.max(vertical, Math.abs(point.y));
                }
            });
        },
        verify() {
            expect(upperEdge).toBeLessThan(0.72);
            expect(depth).toBeLessThan(1);
            expect(bottom).toBeGreaterThan(-3);
            expect(horizontal).toBeLessThan(1);
            expect(vertical).toBeLessThan(1);
            expect(lowerEdge).toBeLessThan(0.73);
        },
    };
}

it("banks inward, leads with the nose and keeps the whale above the reef and in view", () => {
    const whale = createWhale();
    const bounds = framing(whale);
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
                bounds.include(camera);
            }
        }
    }
    whale.dispose();
    bounds.verify();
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

// The 30-second sequence from the independent M2 iteration 5 review.
function controlsAt(t: number) {
    return {
        left: t < 3 || (t >= 10 && t < 16) || (t >= 18 && t < 25),
        right: (t >= 3 && t < 6) || (t >= 16 && t < 18) || (t >= 25 && t < 28),
        forward: t >= 6 && t < 18,
        pressed: t === 6,
        brake: t >= 26,
    };
}

it("preserves the accepted M2 course across frame rates and repeated reversals", () => {
    // From 16dfdd4: seconds, speed, x, z, heading, lean, camera yaw.
    const checkpoints = [
        [3, 0.55, -0.184724, -1.143448, 0.344262, 1, 0.251507],
        [6, 0.55, -0.82211, -2.662703, 0.254541, -1, 0.334129],
        [12, 2.466407, -2.90794, -11.162677, 0.491936, 1, 0.379338],
        [17, 3.132985, -15.009545, -17.038105, 1.612137, 0.2, 1.535024],
        [19, 2.961264, -21.476675, -17.092861, 1.512126, 0.2, 1.525345],
        [25, 1.228926, -31.602813, -12.303529, 2.734423, 1, 2.62499],
        [26, 1.023333, -31.974552, -11.243265, 2.850424, 0.2, 2.790031],
        [30, 0, -32.078208, -10.893355, 2.85114, 0, 2.8511],
    ] as const;
    const states = [30, 60, 120].map((fps) => ({ fps, s: createSwimmer() }));
    // Compare at each common 1/30-second boundary over four passes.
    for (let frame = 0; frame < 120 * 30; frame++) {
        const second = Math.floor(frame / 30) % 30;
        for (const { fps, s } of states) {
            const input = controlsAt(second);
            input.pressed = input.pressed && frame % 30 === 0;
            for (let i = 0; i < fps / 30; i++)
                advanceSwimmer(s, input, 1 / fps);
        }
        const reference = states[2]!.s;
        for (const { s } of states.slice(0, 2)) {
            expect(s.turn).toEqual(reference.turn);
            expect(s.speed).toEqual(reference.speed);
            expect(s.stroke).toEqual(reference.stroke);
        }
        if ((frame + 1) % 30 !== 0) continue;
        const expected = checkpoints.find((row) => row[0] === (frame + 1) / 30);
        if (expected) {
            const { x, z, heading, lean, cameraHeading } = reference.turn;
            [reference.speed, x, z, heading, lean, cameraHeading].forEach(
                (value, i) => expect(value).toBeCloseTo(expected[i + 1]!, 5),
            );
        }
    }
});

it("keeps every block in view and clear of the reef through moving transitions", () => {
    const whale = createWhale();
    const s = createSwimmer();
    const bounds = framing(whale);
    const cameras = [0.5, 0.98, 16 / 9].map(
        (aspect) => new PerspectiveCamera(55, aspect, 0.1, 100),
    );
    for (let i = 0; i < 300; i++) {
        advanceSwimmer(s, controlsAt(i / 10), 0.1);
        whale.body.rotation.y = s.turn.heading;
        whale.pose(
            s.stroke.waveSeconds,
            ease(s.stroke.tailProgress),
            ease(s.stroke.finProgress),
            s.turn,
        );
        for (const camera of cameras) {
            follow(camera, whale.body.position, s.turn.cameraHeading);
            camera.updateMatrixWorld();
            bounds.include(camera);
        }
    }
    whale.dispose();
    bounds.verify();
});

it("frames dives and banked ascents without roll or reef contact", () => {
    const whale = createWhale(),
        s = createSwimmer(),
        bounds = framing(whale);
    const cameras = [0.5, 0.98, 16 / 9].map(
        (a) => new PerspectiveCamera(55, a, 0.1, 100),
    );
    for (let i = 0; i < 520; i++) {
        run(s, 0.1, {
            forward: true,
            down: i < 160 || i >= 350,
            up: i >= 160 && i < 350,
            left: i % 120 < 60,
            right: i % 120 >= 60,
        });
        const { dive, heading, cameraHeading } = s.turn;
        whale.body.rotation.x = dive.pitch;
        whale.body.rotation.y = heading;
        whale.pose(
            s.stroke.waveSeconds,
            ease(s.stroke.tailProgress),
            0,
            s.turn,
            dive.pitch - dive.trailingPitch,
        );
        for (const camera of cameras) {
            follow(
                camera,
                whale.body.position,
                cameraHeading,
                dive.cameraPitch,
                dive.pitch,
            );
            camera.updateMatrixWorld();
            expect(camera.matrixWorld.elements[1]).toBeCloseTo(0);
            bounds.include(camera, dive.height - minHeight);
        }
    }
    whale.dispose();
    bounds.verify();
});

it("centers the spine behind the whale and keeps the nose above the tail during dives", () => {
    const center = new Vector3(2, 1.4, -8);
    for (const aspect of [0.5, 1, 16 / 9]) {
        const camera = new PerspectiveCamera(55, aspect, 0.1, 100);
        for (const yaw of [0, 1.2, Math.PI, -2]) {
            for (const pitch of [0, -Math.PI / 4, 0.61]) {
                follow(camera, center, yaw, pitch * 0.65, pitch);
                camera.updateMatrixWorld();
                const back = new Vector3(
                    Math.sin(yaw) * Math.cos(pitch),
                    -Math.sin(pitch),
                    Math.cos(yaw) * Math.cos(pitch),
                );
                const offset = camera.position.clone().sub(center);
                expect(offset.dot(back)).toBeGreaterThan(0);
                expect(offset.y).toBeGreaterThan(0);
                const nose = center
                    .clone()
                    .addScaledVector(back, -6)
                    .project(camera);
                const tail = center
                    .clone()
                    .addScaledVector(back, 7)
                    .project(camera);
                expect(nose.x).toBeCloseTo(0);
                expect(tail.x).toBeCloseTo(0);
                expect(nose.y - tail.y).toBeGreaterThan(0.45);
            }
        }
    }
});
