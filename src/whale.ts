import * as T from "three";
import { straight, type TurnPose } from "./turn";
import { spineHeight } from "./swim";

// Half-width and half-height of each transverse slice, nose to tail.
const sections = [
    [0.86, 0.55],
    [1.24, 0.84],
    [1.48, 1.02],
    [1.62, 1.16],
    [1.7, 1.27],
    [1.75, 1.35],
    [1.76, 1.38],
    [1.74, 1.39],
    [1.69, 1.36],
    [1.6, 1.3],
    [1.49, 1.22],
    [1.37, 1.14],
    [1.23, 1.06],
    [1.08, 0.97],
    [0.94, 0.88],
    [0.8, 0.8],
    [0.67, 0.72],
    [0.56, 0.64],
    [0.46, 0.55],
    [0.38, 0.46],
    [0.32, 0.37],
    [0.29, 0.3],
    [0.34, 0.24],
    [0.52, 0.19],
] as const;

export function createWhale(): {
    body: T.Group;
    pose: (
        seconds: number,
        effort?: number,
        braking?: number,
        turn?: TurnPose,
        flex?: number,
    ) => void;
    dispose: () => void;
} {
    const body = new T.Group();
    const cube = new T.BoxGeometry();
    const skin = new T.MeshStandardMaterial({
        color: 0x809bc5,
        emissive: 0x193353,
    });
    const back = new T.MeshStandardMaterial({
        color: 0x6387b2,
        emissive: 0x15294a,
    });
    const belly = new T.MeshStandardMaterial({ color: 0xb3d6da });
    const eye = new T.MeshStandardMaterial({ color: 0x060e20 });
    function block(
        parent: T.Group,
        material: T.Material,
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
    ) {
        const mesh = new T.Mesh(cube, material);
        mesh.scale.set(w, h, d);
        mesh.position.set(x, y, z);
        parent.add(mesh);
    }
    const flippers: T.Group[] = [];
    const slices = sections.map(([w, h], i) => {
        const slice = new T.Group();
        body.add(slice);
        slice.position.z = -6 + i * 0.5;
        // Overlap neighbours so the underside stays closed during flexion.
        block(slice, skin, 0, 0, 0, w * 2, h * 1.12, 0.58);
        block(slice, back, 0, h * 0.58, 0, w * 1.7, h * 0.5, 0.58);
        block(slice, back, 0, h * 0.89, 0, w * 1.08, h * 0.22, 0.58);
        block(slice, belly, 0, -h * 0.76, 0, w * 1.58, h * 0.48, 0.58);
        if (i === 14 || i === 15)
            block(slice, back, 0, h, 0, 0.2, i === 14 ? 0.46 : 0.88, 0.52);
        for (const side of [-1, 1]) {
            if (i === 4) block(slice, eye, side * w, -0.2, 0, 0.08, 0.14, 0.18);
            if (i === 7) {
                const fin = new T.Group();
                fin.position.set(side * 1.52, -0.48, 0);
                slice.add(fin);
                flippers.push(fin);
                for (let j = 0; j < 7; j++) {
                    block(
                        fin,
                        j < 5 ? skin : belly,
                        side * j * 0.35,
                        -j * 0.13,
                        j * 0.35,
                        0.48,
                        0.3 - j * 0.015,
                        1.35 - j * 0.12,
                    );
                }
            }
            if (i === sections.length - 1) {
                for (let j = 0; j < 8; j++) {
                    const span = 0.19 + j * 0.38;
                    block(
                        slice,
                        j === 7 ? skin : back,
                        side * span,
                        0,
                        0.19 + 0.12 * j + 0.015 * j * j,
                        0.4,
                        0.36 - j * 0.032,
                        [0.74, 1.28, 1.6, 1.74, 1.62, 1.36, 1.02, 0.62][j]!,
                    );
                }
            }
        }
        return slice;
    });
    body.position.set(0, 1.4, -8);
    const neutral = straight();
    function pose(
        seconds: number,
        effort = 1,
        braking = 0,
        turn: TurnPose = neutral,
        flex = 0,
    ) {
        const { lean, shoulder, tail, phase } = turn;
        body.rotation.order = "YXZ";
        body.rotation.z = lean * T.MathUtils.degToRad(25);

        // Raise and reach forward, letting the two fins trim at different times.
        const trim = Math.abs(shoulder) * (1 - braking);
        for (const fin of flippers) {
            const side = Math.sign(fin.position.x);
            const adjustment = Math.sin(phase + side * shoulder * 0.85);
            fin.rotation.x =
                braking * 0.58 +
                flex * (1 - braking) -
                trim * (0.22 + 0.11 * adjustment + side * shoulder * 0.08);
            fin.rotation.y =
                side * trim * (0.21 + 0.1 * Math.cos(phase + side * shoulder));
        }

        // Let the bend ease aft. Keep the midsection tangent continuous as
        // the nose starts the next turn and the tail finishes the last one.
        const relaxed = 1 - effort;
        const front = lean * (0.94 + relaxed * 0.16 * Math.sin(phase));
        const aft = tail * (0.95 + relaxed * 0.31 * Math.sin(phase - 1.15));
        const arch =
            Math.abs(tail) * (0.21 + relaxed * 0.14 * Math.sin(phase - 1.6));
        const height = (z: number) =>
            spineHeight(z, seconds) * effort +
            (flex * z * z) / 12 +
            arch * (Math.max(0, z) / 5.5) ** 2;
        for (const slice of slices) {
            const z = slice.position.z;
            const bend = z < 0 ? front : aft;
            slice.position.x = -0.022 * bend * z * z;
            slice.rotation.y = -Math.atan(0.044 * bend * z);
            slice.position.y = height(z);
            slice.rotation.x = -Math.atan2(
                height(z + 0.25) - height(z - 0.25),
                0.5,
            );
        }
    }
    return {
        body,
        pose,
        dispose() {
            cube.dispose();
            for (const material of [skin, back, belly, eye]) material.dispose();
        },
    };
}
