import type { PerspectiveCamera, Vector3 } from "three";

export function follow(
    camera: PerspectiveCamera,
    center: Vector3,
    yaw: number,
): number {
    const distance = Math.max(1, 0.98 / camera.aspect);

    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const side = -7.2 * distance;
    const back = 3.2 + 10.6 * distance;
    camera.position.set(
        center.x + side * cos + back * sin,
        center.y + 7.3 * distance,
        center.z + back * cos - side * sin,
    );
    camera.lookAt(center.x + 3.2 * sin, center.y - 0.45, center.z + 3.2 * cos);

    // Compensate for the portrait pullback so fog does not hide the whale.
    return 0.038 / distance;
}
