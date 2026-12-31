import * as T from "three";

import { minHeight } from "./dive";

export function createReef(): {
    scene: T.Group;
    cliffs: T.InstancedMesh;
    scroll: (x: number, z: number, seconds: number, height?: number) => void;
    dispose: () => void;
} {
    const scene = new T.Group();
    const random = () => T.MathUtils.seededRandom();
    T.MathUtils.seededRandom(42);
    const matrix = new T.Matrix4();
    const rows = 32;
    const tileLength = rows * 2;
    const pillars = [
        [-11, -18, 5],
        [13, -11, 4],
        [4, -30, 3],
        [-23, 7, 6],
        [3, 9, 4],
        [22, 19, 6],
        [-10, 25, 3],
        [28, -24, 3],
    ] as const;
    const cliffs = new T.InstancedMesh(
        new T.BoxGeometry(),
        new T.MeshStandardMaterial(),
        rows * rows,
    );
    for (let i = 0; i < cliffs.count; i++) {
        const x = (i % rows) * 2 - rows + 1;
        const z = Math.floor(i / rows) * 2 - rows + 1;
        let height = -12 + Math.sin(x * 0.26) + Math.sin(z * 0.32);
        for (const [px, pz, radius] of pillars) {
            const r = Math.hypot(x - px, z - pz) / radius;
            height = Math.max(height, -3 - 4 * r * r);
        }
        const top = Math.min(-3, Math.floor(height + random() * 2));
        matrix.makeScale(2, 20 + top, 2).setPosition(x, top / 2 - 10, z);
        cliffs.setMatrixAt(i, matrix);
        cliffs.setColorAt(
            i,
            new T.Color(0x225777).multiplyScalar(0.45 + random() * 0.6),
        );
    }

    const dust = new T.BufferGeometry();
    dust.setAttribute(
        "position",
        new T.Float32BufferAttribute(
            Array.from(
                { length: 15360 },
                (_, i) => (random() - 0.5) * (i % 3 === 1 ? 64 : tileLength),
            ),
            3,
        ),
    );
    const particles = new T.Points(
        dust,
        new T.PointsMaterial({
            color: 0xb8fffa,
            size: 0.035,
            transparent: true,
            opacity: 0.42,
            blending: T.AdditiveBlending,
            depthWrite: false,
        }),
    );
    // Keep the nearest copy and its eight neighbours around the whale.
    const tiles = Array.from({ length: 9 }, (_, i) => {
        const tile = new T.Group();
        const rocks = i === 4 ? cliffs : cliffs.clone();
        const specks = i === 4 ? particles : particles.clone();
        tile.add(rocks, specks);
        scene.add(tile);
        return {
            tile,
            dx: (i % 3) - 1,
            dz: Math.floor(i / 3) - 1,
            rocks,
            specks,
        };
    });
    const wrap = (v: number) => Math.round(v / tileLength) * tileLength - v;
    return {
        scene,
        cliffs,
        scroll(x, z, seconds, height = 0) {
            for (const { tile, dx, dz, specks, rocks } of tiles) {
                tile.position.y = -height;
                rocks.position.y = minHeight;
                tile.position.x = wrap(x) + dx * tileLength;
                tile.position.z = wrap(z) + dz * tileLength;
                specks.position.x = Math.sin(seconds * 0.35) * 0.6;
            }
        },
        dispose() {
            for (const { rocks } of tiles) rocks.dispose();
            cliffs.geometry.dispose();
            cliffs.material.dispose();
            dust.dispose();
            particles.material.dispose();
        },
    };
}
