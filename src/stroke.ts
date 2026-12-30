import { beatSeconds } from "./swim";

export interface Stroke {
    waveSeconds: number;
    tailProgress: number;
    finProgress: number;
    catchUpSeconds: number;
    phaseOffset: number;
    wasPushing: boolean;
}

export function restingStroke(): Stroke {
    return {
        waveSeconds: 0,
        tailProgress: 0,
        finProgress: 0,
        catchUpSeconds: 0,
        phaseOffset: 0,
        wasPushing: false,
    };
}

export function ease(progress: number): number {
    return progress * progress * (3 - 2 * progress);
}

function progress(value: number, elapsed: number): number {
    // Snap roundoff at the endpoints so a fully rested tail restarts cleanly.
    const next = value + elapsed;
    if (next < 1e-10) return 0;
    return next > 1 - 1e-10 ? 1 : next;
}

// Visual motion has its own clock. Never feed these transitions back into thrust.
export function stepStroke(
    stroke: Stroke,
    pushing: boolean,
    braking: boolean,
    driveSeconds: number,
    dt: number,
    paddling = false,
): void {
    stroke.finProgress = progress(
        stroke.finProgress,
        dt / (braking ? 0.9 : -1.25),
    );
    if (pushing) {
        if (!stroke.wasPushing) {
            // Start just before the first downsweep. On interruption take the
            // shortest route back to the propulsive wave without snapping.
            const offset = stroke.waveSeconds + dt - driveSeconds;
            stroke.phaseOffset =
                stroke.tailProgress === 0
                    ? -0.63
                    : offset - Math.round(offset / beatSeconds) * beatSeconds;
            stroke.catchUpSeconds = 0;
        }
        stroke.catchUpSeconds += dt;
        const blend = ease(
            progress(0, (stroke.catchUpSeconds - 1.1) / (beatSeconds - 1.1)),
        );
        stroke.waveSeconds = driveSeconds + stroke.phaseOffset * (1 - blend);
    } else if (paddling) {
        stroke.waveSeconds += dt * 0.8;
        stroke.tailProgress += Math.min(
            dt / 1.1,
            Math.max(-dt / 1.75, 0.42 - stroke.tailProgress),
        );
        stroke.wasPushing = false;
        return;
    } else {
        // Follow through briefly, then straighten without starting another beat.
        stroke.waveSeconds += dt * stroke.tailProgress ** 5;
    }
    stroke.tailProgress = progress(
        stroke.tailProgress,
        dt / (pushing ? 1.1 : -1.75),
    );
    stroke.wasPushing = pushing;
}
