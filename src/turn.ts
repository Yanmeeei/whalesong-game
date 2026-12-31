import { level, pitchWhale, type DepthInput } from "./dive";

export interface TurnPose {
    lean: number;
    shoulder: number;
    tail: number;
    phase: number;
}

export interface Turn extends TurnPose {
    dive: ReturnType<typeof level>;
    x: number;
    z: number;
    heading: number;
    cameraHeading: number;
    tap: number;
    tapTime: number;
}

export function straight(): Turn {
    return {
        dive: level(),
        x: 0,
        z: 0,
        heading: 0,
        cameraHeading: 0,
        lean: 0,
        shoulder: 0,
        tail: 0,
        phase: 0,
        tap: 0,
        tapTime: 0,
    };
}

export interface Steering extends DepthInput {
    left?: boolean;
    right?: boolean;
    turnPress?: number;
}

// Positive yaw turns toward local -X. Keep angles continuous through full circles.
export function steer(
    turn: Turn,
    input: Steering,
    speed: number,
    passive: boolean,
    dt: number,
    braking = false,
): number {
    if (input.turnPress) {
        turn.tap = input.turnPress;
        turn.tapTime = 0.15;
    }
    if (input.left && input.right) turn.tapTime = 0;
    const held = Number(!!input.left) - Number(!!input.right);
    const direction = held || (turn.tapTime > 0 ? turn.tap : 0);
    turn.tapTime = Math.max(0, turn.tapTime - dt);
    const target = speed === 0 && !passive ? 0 : direction;
    const change = dt / (target ? 1.25 : 0.85);
    turn.lean += Math.max(-change, Math.min(change, target - turn.lean));

    // Gentle strokes sustain a tight arc near rest. Never override braking.
    const pitching = pitchWhale(turn.dive, input, braking, dt);
    if ((direction || pitching) && passive && speed < 0.55)
        speed = Math.min(0.55, speed + dt * 0.48);
    const rate =
        Math.min(1, speed / 0.55) * (0.16 + 0.09 * Math.min(1, speed / 3));
    turn.heading += turn.lean * rate * dt;
    turn.cameraHeading +=
        (turn.heading - turn.cameraHeading) * (1 - Math.exp(-dt / 0.55));
    turn.dive.height += Math.sin(turn.dive.pitch) * speed * dt;
    const horizontal = speed * Math.cos(turn.dive.pitch);
    turn.x -= Math.sin(turn.heading) * horizontal * dt;
    turn.z -= Math.cos(turn.heading) * horizontal * dt;
    // Visual response only. Sample the bend at the fixed simulation rate so
    // the tail can finish a turn even after the bank has leveled out.
    turn.shoulder += (turn.lean - turn.shoulder) * (1 - Math.exp(-dt / 0.17));
    turn.tail += (turn.shoulder - turn.tail) * (1 - Math.exp(-dt / 0.38));
    if (
        turn.lean === 0 &&
        Math.abs(turn.shoulder) + Math.abs(turn.tail) < 0.001
    ) {
        turn.shoulder = turn.tail = turn.phase = 0;
    } else {
        turn.phase += dt * ((2 * Math.PI) / 5.8);
    }
    return speed;
}
