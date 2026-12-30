import { it, expect } from "vitest";
import { createReef } from "./reef";
import { Matrix4 } from "three";

it("keeps the full swimming lane clear even with flippers lowered", () => {
    const reef = createReef();
    const matrix = new Matrix4();
    for (let i = 0; i < reef.cliffs.count; i++) {
        reef.cliffs.getMatrixAt(i, matrix);
        if (Math.abs(matrix.elements[12]) <= 4.5) {
            const top = matrix.elements[13] + matrix.elements[5] / 2;
            expect(top).toBeLessThanOrEqual(-2);
        }
    }
    reef.dispose();
});
