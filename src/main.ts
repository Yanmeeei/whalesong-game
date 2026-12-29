import * as T from "three";
import { advance } from "./motion";
import { createWhale } from "./whale";
import { durationSeconds } from "./swim";
import "./style.css";

const canvas = document.querySelector("canvas")!;
const button = document.querySelector("button")!;
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new T.Scene();
const fog = new T.FogExp2(0x105273, 0.038);
scene.fog = fog;
const camera = new T.PerspectiveCamera(55, 1, 0.1, 100);
const sun = new T.DirectionalLight(0x80fafa, 3);
sun.position.set(4, 12, -5);
scene.add(sun, new T.HemisphereLight(0x66acc8, 0x020917, 0.8));

const random = () => T.MathUtils.seededRandom();
T.MathUtils.seededRandom(42);
const matrix = new T.Matrix4();
const cliffs = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial(),
    480,
);
for (let i = 0; i < cliffs.count; i++) {
    const x = (i % 24) - 12;
    const depth = Math.floor(i / 24);
    const top = Math.floor(
        -8 +
            Math.abs(x + 2 * Math.sin(depth * 0.4)) * 0.94 +
            Math.sin(depth) * 1.6 +
            random() * 2,
    );
    matrix
        .makeScale(1.5, 20 + top, 1.5)
        .setPosition(x * 1.5, top / 2 - 10, -depth * 1.5);
    cliffs.setMatrixAt(i, matrix);
    cliffs.setColorAt(
        i,
        new T.Color(0x225777).multiplyScalar(0.45 + random() * 0.6),
    );
}
scene.add(cliffs);
const dust = new T.BufferGeometry();
dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
        Array.from({ length: 4500 }, () => random() * 40 - 20),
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
scene.add(particles);
const whale = createWhale();
scene.add(whale.body);
window.addEventListener("pagehide", (event) => {
    if (!event.persisted) {
        renderer.setAnimationLoop(null);
        whale.dispose();
    }
});
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let seconds = 0;
let last = performance.now();
function draw() {
    whale.pose(seconds);
    const depth = whale.body.position.z;
    const distance = Math.max(1, 0.98 / camera.aspect);
    // Compensate for the portrait pullback so fog does not hide the whale.
    fog.density = 0.038 / distance;
    camera.position.set(
        -7.2 * distance,
        whale.body.position.y + 7.3 * distance,
        depth + 2 + 10.6 * distance,
    );
    camera.lookAt(0, whale.body.position.y, depth + 2);
    particles.rotation.y = seconds * 0.025;
    renderer.render(scene, camera);
}
function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    draw();
}
function frame(now: number) {
    seconds = Math.min(
        durationSeconds,
        advance(seconds, Math.max(0, now - last) / 1000, paused),
    );
    if (seconds === durationSeconds) {
        paused = true;
        updateMotion();
    }
    last = now;
    draw();
}
function updateMotion() {
    button.textContent =
        seconds === durationSeconds ? "Replay" : paused ? "Resume" : "Pause";
    last = performance.now();
    renderer.setAnimationLoop(paused ? null : frame);
}
button.onclick = () => {
    if (seconds === durationSeconds) {
        seconds = 0;
        draw();
    }
    paused = !paused;
    updateMotion();
};
window.addEventListener("resize", resize);
resize();
updateMotion();
button.hidden = false;
