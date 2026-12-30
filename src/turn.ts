export interface Turn {
    x: number;
    z: number;
    heading: number;
    cameraHeading: number;
    lean: number;
    tap: number;
    tapTime: number;
}

export function straight(): Turn {
    return {
        x: 0,
        z: 0,
        heading: 0,
        cameraHeading: 0,
        lean: 0,
        tap: 0,
        tapTime: 0,
    };
}

export interface Steering {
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
    if (direction && passive && speed < 0.55)
        speed = Math.min(0.55, speed + dt * 0.48);
    const rate =
        Math.min(1, speed / 0.55) * (0.16 + 0.09 * Math.min(1, speed / 3));
    turn.heading += turn.lean * rate * dt;
    turn.cameraHeading +=
        (turn.heading - turn.cameraHeading) * (1 - Math.exp(-dt / 0.55));
    turn.x -= Math.sin(turn.heading) * speed * dt;
    turn.z -= Math.cos(turn.heading) * speed * dt;
    return speed;
}
