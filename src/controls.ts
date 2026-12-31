import type { SwimInput } from "./propulsion";

export function bindControls(
    isPaused: () => boolean,
    reset: () => void,
): { input: SwimInput; clear: () => void } {
    const input: SwimInput = { forward: false, brake: false, pressed: false };
    const shifts = new Set<string>();
    function clear() {
        shifts.clear();
        input.up = input.down = false;
        input.pitchPress = 0;
        input.left = input.right = false;
        input.turnPress = 0;
        input.forward = input.brake = input.pressed = false;
    }
    window.addEventListener("keydown", (event) => {
        if (event.repeat || event.ctrlKey || event.altKey || event.metaKey)
            return;
        if (event.code === "KeyR") reset();
        if (isPaused()) return;
        if (event.code === "Space") {
            if (event.target instanceof HTMLButtonElement) return;
            event.preventDefault();
            input.up = true;
            input.pitchPress = 1;
        }
        if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
            shifts.add(event.code);
            input.down = true;
            input.pitchPress = -1;
        }
        if (event.code === "KeyA") {
            input.left = true;
            input.turnPress = 1;
        }
        if (event.code === "KeyD") {
            input.right = true;
            input.turnPress = -1;
        }
        if (event.code === "KeyW") input.forward = input.pressed = true;
        if (event.code === "KeyS") input.brake = true;
    });
    window.addEventListener("keyup", (event) => {
        if (event.code === "Space") input.up = false;
        if (shifts.delete(event.code)) input.down = shifts.size > 0;
        if (event.code === "KeyA") input.left = false;
        if (event.code === "KeyD") input.right = false;
        if (event.code === "KeyW") input.forward = false;
        if (event.code === "KeyS") input.brake = false;
    });
    window.addEventListener("blur", clear);
    return { input, clear };
}
