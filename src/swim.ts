export const beatSeconds = 4;
export const durationSeconds = beatSeconds * 3;

export function swimDepth(seconds: number): number {
    return -8 - 15 * Math.min(seconds / durationSeconds, 1);
}

// The forebody pitches as a unit, easing into the shoulder over one unit.
// Keep the nose roughly in phase with the fluke root at z = 5.5.
export function spineHeight(z: number, seconds: number): number {
    const phase = (seconds * 2 * Math.PI) / beatSeconds;
    if (z < -2) {
        const forward = -2 - z;
        const lever = forward < 1 ? forward ** 2 / 2 : forward - 0.5;
        return 0.06 * lever * Math.sin(phase - 2.25);
    }
    const bend = (z + 2) / 8;
    return 1.22 * bend ** 2 * Math.sin(phase - bend * 2.4);
}
