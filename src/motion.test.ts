import { expect, it } from "vitest";
import { advance } from "./motion";
it("freezes the scene while paused and limits jumps after a background tab resumes", () => {
    expect(advance(4, 0.02, true)).toBe(4);
    expect(advance(4, 8, false)).toBeCloseTo(4.1);
});
it("advances equally at common refresh rates", () => {
    for (const fps of [30, 60, 120]) {
        let time = 0;
        for (let i = 0; i < fps; i++) time = advance(time, 1 / fps, false);
        expect(time).toBeCloseTo(1);
    }
});
