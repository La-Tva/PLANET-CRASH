import { Engine, Scene, ArcRotateCamera, HemisphericLight, Vector3 } from "@babylonjs/core";


export const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
export const engine = new Engine(canvas, true);
export const scene = new Scene(engine);

const camera = new ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 5, Vector3.Zero(), scene);
camera.attachControl(canvas, true);

new HemisphericLight("light", new Vector3(0, 1, 0), scene);

engine.runRenderLoop(() => scene.render());
window.addEventListener("resize", () => engine.resize());
