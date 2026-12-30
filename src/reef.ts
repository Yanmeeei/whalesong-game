import * as T from "three";

export function createReef(): {
    scene: T.Group;
    cliffs: T.InstancedMesh;
    scroll: (distance: number, seconds: number) => void;
    dispose: () => void;
} {
    const scene = new T.Group();
    const random = () => T.MathUtils.seededRandom();
    T.MathUtils.seededRandom(42);
    const matrix = new T.Matrix4();
    const rows = 40;
    const tileLength = rows * 1.5;
    const cliffs = new T.InstancedMesh(
        new T.BoxGeometry(),
        new T.MeshStandardMaterial(),
        rows * 24,
    );
    for (let i = 0; i < cliffs.count; i++) {
        const x = (i % 24) - 12;
        const depth = Math.floor(i / 24);
        const height = Math.floor(
            -8 +
                Math.abs(x + 2 * Math.sin(depth * 0.4)) * 0.94 +
                Math.sin(depth) * 1.6 +
                random() * 2,
        );
        // Reserve clearance for the flippers when braking anywhere on the loop.
        const top = Math.abs(x) <= 3 ? Math.min(-2, height) : height;
        matrix
            .makeScale(1.5, 20 + top, 1.5)
            .setPosition(x * 1.5, top / 2 - 10, -depth * 1.5);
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
            Array.from({ length: 6750 }, (_, i) =>
                i % 3 === 2 ? -random() * tileLength : random() * 40 - 20,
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
            opacity: 0.55,
        }),
    );
    // Scroll the reef around a fixed whale. Recycle only beyond the visible range.
    const tiles = [-1, 0, 1, 2].map((offset) => {
        const tile = new T.Group();
        const rocks = offset === 0 ? cliffs : cliffs.clone();
        const specks = offset === 0 ? particles : particles.clone();
        tile.add(rocks, specks);
        scene.add(tile);
        return { tile, offset, rocks, specks };
    });
    return {
        scene,
        cliffs,
        scroll(distance, seconds) {
            for (const { tile, offset, specks } of tiles) {
                tile.position.z = (distance % tileLength) - offset * tileLength;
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
