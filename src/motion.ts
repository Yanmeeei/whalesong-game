export function advance(
    seconds: number,
    deltaSeconds: number,
    paused: boolean,
): number {
    return paused ? seconds : seconds + Math.min(deltaSeconds, 0.1);
}
