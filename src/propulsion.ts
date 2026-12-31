import { straight, steer, type Steering, type Turn } from "./turn";
import { ease, restingStroke, stepStroke, type Stroke } from "./stroke";
import { beatSeconds } from "./swim";

export const stepSeconds = 1 / 120;
const effortRisePerSecond = 3;
const beatSteps = Math.round(beatSeconds / stepSeconds);

export interface SwimInput extends Steering {
    forward: boolean;
    brake: boolean;
    pressed: boolean;
}

export interface Swimmer {
    turn: Turn;
    stroke: Stroke;
    remainingSeconds: number;
    distance: number;
    speed: number;
    launching: boolean;
    phaseStep: number;
    effort: number;
    braking: number;
    committedSteps: number;
    queued: boolean;
}
export function createSwimmer(): Swimmer {
    return {
        turn: straight(),
        stroke: restingStroke(),
        remainingSeconds: 0,
        distance: 0,
        speed: 0,
        launching: false,
        phaseStep: 0,
        effort: 0,
        braking: 0,
        committedSteps: 0,
        queued: false,
    };
}

function nextSpeed(
    speed: number,
    phaseStep: number,
    effort: number,
    brake: number,
): number {
    const sweep = Math.cos((phaseStep / beatSteps) * 2 * Math.PI - 2.25);
    const thrust = effort * (0.27 + 0.6 * sweep * sweep);
    const resistance = 0.17 + 0.028 * speed ** 2;
    return Math.max(0, speed + (thrust - resistance - brake) * stepSeconds);
}

// Redistribute part of the first beat's velocity gain over the downsweep.
// Sample once at the physics rate so the last speed matches normal swimming
// exactly, even when the cruise force or water resistance is retuned.
function buildLaunchSpeeds(): number[] {
    const speeds = [0];
    let effort = 0;
    let speed = 0;
    for (let i = 1; i <= beatSteps; i++) {
        effort = Math.min(1, effort + stepSeconds * effortRisePerSecond);
        speed = nextSpeed(speed, i % beatSteps, effort, 0);
        speeds.push(speed);
    }
    const downsweepSeconds = 1.08;
    for (let i = 1; i < beatSteps; i++) {
        const early =
            speed * ease(Math.min(1, (i * stepSeconds) / downsweepSeconds));
        speeds[i] = 0.65 * early + 0.35 * speeds[i]!;
    }
    return speeds;
}
const launchSpeeds = buildLaunchSpeeds();

// A tap commits one beat. Buffer at most one more, never a train of strokes.
export function stepSwimmer(state: Swimmer, input: SwimInput): void {
    if (input.brake) {
        state.committedSteps = 0;
        state.queued = false;
    } else if (input.pressed) {
        if (state.committedSteps) state.queued = true;
        else state.committedSteps = beatSteps;
    }
    const pushing = !input.brake && (input.forward || state.committedSteps > 0);
    if (state.committedSteps && --state.committedSteps === 0 && state.queued) {
        state.committedSteps = beatSteps;
        state.queued = false;
    }

    if (!pushing) state.launching = false;
    else if (state.speed === 0 && state.phaseStep === 0) state.launching = true;

    // Preserve the original force ramps independently of fin animation.
    const dt = stepSeconds;
    state.effort = Math.min(
        1,
        Math.max(0, state.effort + dt * (pushing ? effortRisePerSecond : -1.6)),
    );
    state.braking = Math.min(
        1,
        Math.max(0, state.braking + dt * (input.brake ? 3 : -2)),
    );
    if (state.effort > 0) state.phaseStep = (state.phaseStep + 1) % beatSteps;
    else state.phaseStep = 0;

    if (state.launching) {
        state.speed = launchSpeeds[state.phaseStep || beatSteps]!;
        if (state.phaseStep === 0) state.launching = false;
    } else {
        const brake = input.brake ? 2.1 * state.braking : 0;
        state.speed = nextSpeed(
            state.speed,
            state.phaseStep,
            pushing ? state.effort : 0,
            brake,
        );
    }
    const speed = steer(
        state.turn,
        input,
        state.speed,
        !pushing && !input.brake,
        dt,
        input.brake,
    );
    const paddling = speed > state.speed;
    state.speed = speed;
    stepStroke(
        state.stroke,
        pushing,
        input.brake,
        state.phaseStep * dt,
        dt,
        paddling,
    );
    state.distance += state.speed * dt;
}

// Consume a press once even when a frame covers several physics steps.
export function advanceSwimmer(
    state: Swimmer,
    input: SwimInput,
    deltaSeconds: number,
): void {
    state.remainingSeconds += deltaSeconds;
    while (state.remainingSeconds + 1e-10 >= stepSeconds) {
        stepSwimmer(state, input);
        input.pressed = false;
        if (input.pitchPress) input.pitchPress = 0;
        if (input.turnPress) input.turnPress = 0;
        state.remainingSeconds -= stepSeconds;
    }
}
