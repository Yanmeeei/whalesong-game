import type { PerspectiveCamera, Vector3 } from "three";

export function follow(
    camera: PerspectiveCamera,
    center: Vector3,
    yaw: number,
    pitch = 0,
    bodyPitch = 0,
): number {
    const distance = Math.max(1, 0.98 / camera.aspect);

    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const side = -7.2 * distance;
    const c = Math.cos(pitch),
        s = Math.sin(pitch);
    const back = (3.2 + 10.6 * distance) * c + 7.3 * distance * s;
    const height = 7.3 * distance * c - (3.2 + 10.6 * distance) * s;
    const aim = 3.2 * c - 0.45 * s;
    camera.position.set(
        center.x + side * cos + back * sin,
        center.y + height,
        center.z + back * cos - side * sin,
    );
    camera.lookAt(
        center.x + aim * sin,
        center.y - 0.45 * c - 3.2 * s - Math.max(0, bodyPitch) * 1.2,
        center.z + aim * cos,
    );

    // Compensate for the portrait pullback so fog does not hide the whale.
    return 0.038 / distance;
}
