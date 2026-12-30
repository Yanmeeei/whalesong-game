import * as T from "three";
import { advance } from "./motion";
import { createWhale } from "./whale";
import { createSwimmer, advanceSwimmer } from "./propulsion";
import { bindControls } from "./controls";
import { createReef } from "./reef";
import { ease } from "./stroke";
import "./style.css";

const canvas = document.querySelector("canvas")!;
const button = document.querySelector<HTMLButtonElement>("#motion")!;
const resetButton = document.querySelector<HTMLButtonElement>("#reset")!;
const labels = {
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    swim: "Swim",
    slow: "Slow down",
};
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new T.Scene();
const fog = new T.FogExp2(0x105273, 0.038);
scene.fog = fog;
const camera = new T.PerspectiveCamera(55, 1, 0.1, 100);
const sun = new T.DirectionalLight(0x80fafa, 3);
sun.position.set(4, 12, -5);
scene.add(sun, new T.HemisphereLight(0x66acc8, 0x020917, 0.8));

const reef = createReef();
scene.add(reef.scene);
const whale = createWhale();
scene.add(whale.body);
window.addEventListener("pagehide", (event) => {
    if (!event.persisted) {
        renderer.setAnimationLoop(null);
        whale.dispose();
        reef.dispose();
        renderer.dispose();
    }
});
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let swimmer = createSwimmer();

let seconds = 0;
const controls = bindControls(() => paused, reset);
let last = performance.now();
function draw() {
    whale.pose(
        swimmer.stroke.waveSeconds,
        ease(swimmer.stroke.tailProgress),
        ease(swimmer.stroke.finProgress),
    );
    canvas.dataset.distance = swimmer.distance.toFixed(4);
    reef.scroll(swimmer.distance, seconds);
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
    const delta = advance(0, Math.max(0, now - last) / 1000, paused);
    seconds += delta;
    advanceSwimmer(swimmer, controls.input, delta);
    last = now;
    draw();
}
function updateMotion() {
    button.textContent = paused ? labels.resume : labels.pause;
    controls.clear();
    last = performance.now();
    renderer.setAnimationLoop(paused ? null : frame);
}
function reset() {
    controls.clear();
    seconds = 0;
    swimmer = createSwimmer();
    last = performance.now();
    draw();
}
resetButton.onclick = reset;
resetButton.textContent = labels.reset;
document.querySelector("#restart")!.textContent = labels.reset;
document.querySelector("#swim")!.textContent = labels.swim;
document.querySelector("#slow")!.textContent = labels.slow;
button.onclick = () => {
    paused = !paused;
    updateMotion();
};
window.addEventListener("resize", resize);
resize();
updateMotion();
button.hidden = false;
resetButton.hidden = false;
