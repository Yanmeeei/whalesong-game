import { it, expect } from "vitest";
import { createReef } from "./reef";
import { Matrix4 } from "three";

it("keeps the full swimming lane clear even with flippers lowered", () => {
    const reef = createReef();
    const matrix = new Matrix4();
    for (let i = 0; i < reef.cliffs.count; i++) {
        reef.cliffs.getMatrixAt(i, matrix);

        const top = matrix.elements[13] + matrix.elements[5] / 2;
        expect(top).toBeLessThanOrEqual(-3);
    }
    reef.dispose();
});

it("keeps nearby pillars continuous across both tile boundaries", () => {
    const reef = createReef();
    for (const sign of [-1, 1]) {
        reef.scroll(sign * 31.99, sign * 31.99, 0);
        const before = reef.scene.children.map((tile) => tile.position.clone());
        reef.scroll(sign * 32.01, sign * 32.01, 0);
        const nearby = before.filter(
            (p) => Math.max(Math.abs(p.x), Math.abs(p.z)) < 40,
        );
        expect(nearby).toHaveLength(4);
        for (const position of nearby) {
            expect(
                reef.scene.children.some(
                    (tile) => tile.position.distanceTo(position) < 0.03,
                ),
            ).toBe(true);
        }
    }
    reef.dispose();
});
