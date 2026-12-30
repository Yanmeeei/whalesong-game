import { restingStroke, stepStroke, type Stroke } from "./stroke";
import { beatSeconds } from "./swim";

export const stepSeconds = 1 / 120;
const beatSteps = Math.round(beatSeconds / stepSeconds);

export interface SwimInput {
    forward: boolean;
    brake: boolean;
    pressed: boolean;
}

export interface Swimmer {
    stroke: Stroke;
    remainingSeconds: number;
    distance: number;
    speed: number;
    phaseStep: number;
    effort: number;
    braking: number;
    committedSteps: number;
    queued: boolean;
}
export function createSwimmer(): Swimmer {
    return {
        stroke: restingStroke(),
        remainingSeconds: 0,
        distance: 0,
        speed: 0,
        phaseStep: 0,
        effort: 0,
        braking: 0,
        committedSteps: 0,
        queued: false,
    };
}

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

    // Preserve the original force ramps independently of fin animation.
    const dt = stepSeconds;
    state.effort = Math.min(
        1,
        Math.max(0, state.effort + dt * (pushing ? 3 : -1.6)),
    );
    state.braking = Math.min(
        1,
        Math.max(0, state.braking + dt * (input.brake ? 3 : -2)),
    );
    if (state.effort > 0) state.phaseStep = (state.phaseStep + 1) % beatSteps;
    else state.phaseStep = 0;

    stepStroke(state.stroke, pushing, input.brake, state.phaseStep * dt, dt);

    // Both sweeps produce thrust. The fluke root crosses neutral at phase 2.25.
    const sweep = Math.cos((state.phaseStep / beatSteps) * 2 * Math.PI - 2.25);
    const thrust = pushing ? state.effort * (0.27 + 0.6 * sweep * sweep) : 0;
    const resistance = 0.17 + 0.028 * state.speed ** 2;
    const brake = input.brake ? 2.1 * state.braking : 0;
    state.speed = Math.max(0, state.speed + (thrust - resistance - brake) * dt);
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
        state.remainingSeconds -= stepSeconds;
    }
}
