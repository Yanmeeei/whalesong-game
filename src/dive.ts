export const minHeight = -14;
export const maxHeight = 9;
const ascent = (35 * Math.PI) / 180;
const descent = Math.PI / 4;

export interface DepthInput {
    up?: boolean;
    down?: boolean;
    pitchPress?: number;
}

export function level() {
    return {
        height: 0,
        trim: 0,
        pitch: 0,
        trailingPitch: 0,
        cameraPitch: 0,
        tap: 0,
        remaining: 0,
    };
}

export function pitchWhale(
    dive: ReturnType<typeof level>,
    input: DepthInput,
    braking: boolean,
    dt: number,
): boolean {
    if (input.pitchPress) {
        dive.tap = input.pitchPress;
        dive.remaining = 0.25;
    }
    if (braking || (input.up && input.down)) dive.remaining = 0;
    const held = Number(!!input.up) - Number(!!input.down);
    const target = braking ? 0 : held || (dive.remaining > 0 ? dive.tap : 0);
    dive.remaining = Math.max(0, dive.remaining - dt);
    const change = dt / (target && target * dive.trim >= 0 ? 2.8 : 2);
    dive.trim += Math.max(-change, Math.min(change, target - dive.trim));
    // Shed the steering demand too, so reversing at a limit responds immediately.
    dive.trim = Math.max(
        (minHeight - dive.height) / 5,
        Math.min((maxHeight - dive.height) / 5, dive.trim),
    );
    const angle = dive.trim * (dive.trim > 0 ? ascent : descent);
    dive.pitch += (angle - dive.pitch) * (1 - Math.exp(-dt / 0.2));
    // Limit the approach angle in the final five units, including during release.
    dive.pitch = Math.max(
        (-descent * (dive.height - minHeight)) / 5,
        Math.min((ascent * (maxHeight - dive.height)) / 5, dive.pitch),
    );
    if (!dive.trim && Math.abs(dive.pitch) < 0.001) dive.pitch = 0;
    dive.trailingPitch +=
        (dive.pitch - dive.trailingPitch) * (1 - Math.exp(-dt / 0.45));
    dive.cameraPitch +=
        (0.65 * dive.pitch - dive.cameraPitch) * (1 - Math.exp(-dt / 0.7));
    return target !== 0;
}
