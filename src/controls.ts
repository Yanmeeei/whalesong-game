import type { SwimInput } from "./propulsion";

export function bindControls(
    isPaused: () => boolean,
    reset: () => void,
): { input: SwimInput; clear: () => void } {
    const input: SwimInput = { forward: false, brake: false, pressed: false };
    function clear() {
        input.left = input.right = false;
        input.turnPress = 0;
        input.forward = input.brake = input.pressed = false;
    }
    window.addEventListener("keydown", (event) => {
        if (event.repeat || event.ctrlKey || event.altKey || event.metaKey)
            return;
        if (event.code === "KeyR") reset();
        if (isPaused()) return;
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
        if (event.code === "KeyA") input.left = false;
        if (event.code === "KeyD") input.right = false;
        if (event.code === "KeyW") input.forward = false;
        if (event.code === "KeyS") input.brake = false;
    });
    window.addEventListener("blur", clear);
    return { input, clear };
}
