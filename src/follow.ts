import type { PerspectiveCamera, Vector3 } from "three";

export function follow(
    camera: PerspectiveCamera,
    center: Vector3,
    yaw: number,
    pitch = 0,
    bodyPitch = 0,
): number {
    const distance = Math.max(1, 0.86 / camera.aspect);

    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    // A centered view needs more elevation during a dive to see past the flukes.
    const elevation = 0.66 - (pitch + bodyPitch) / 2;
    const radius = 3 + 14 * distance;
    const back = radius * Math.cos(elevation);
    const height = radius * Math.sin(elevation);
    camera.position.set(
        center.x + back * sin,
        center.y + height,
        center.z + back * cos,
    );
    const aim = 3.2 * Math.cos(bodyPitch);
    camera.lookAt(
        center.x + aim * sin,
        center.y - 3.2 * Math.sin(bodyPitch) - 0.45,
        center.z + aim * cos,
    );

    // Compensate for the portrait pullback so fog does not hide the whale.
    return 0.038 / distance;
}
