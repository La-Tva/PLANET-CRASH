import { Engine, Scene, ArcRotateCamera, HemisphericLight, Vector3, HavokPlugin, Color3, Color4, DirectionalLight, ShadowGenerator } from "@babylonjs/core";
import HavokPhysics from "@babylonjs/havok";

export const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
export const engine = new Engine(canvas, true);
export const scene = new Scene(engine);

// Initialisation Havok avec gestion d'erreur
let hk: HavokPlugin;
try {
    const havokInstance = await HavokPhysics({
        locateFile: () => "/HavokPhysics.wasm",
    });
    hk = new HavokPlugin(true, havokInstance);
    scene.enablePhysics(new Vector3(0, -9.81, 0), hk);
} catch (e) {
    console.error("Erreur Havok:", e);
}

// Ambiance
scene.clearColor = new Color4(0.05, 0.05, 0.1, 1);

export const camera = new ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 3, 24, new Vector3(0, 0, 0), scene);
camera.lowerRadiusLimit = 24;
camera.upperRadiusLimit = 24;

const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
light.intensity = 0.5;

export const sun = new DirectionalLight("sun", new Vector3(-1, -2, -1), scene);
sun.position = new Vector3(20, 40, 20);
sun.intensity = 1.0;

// Lumière de zone (Ambiance technologique)
const areaLight = new HemisphericLight("areaLight", new Vector3(0, -1, 0), scene);
areaLight.intensity = 0.3;
areaLight.diffuse = new Color3(0.2, 0.4, 0.8);

export const shadowGenerator = new ShadowGenerator(1024, sun);
shadowGenerator.useBlurExponentialShadowMap = true;

// OPTIMISATION : Les ombres sont statiques
scene.executeWhenReady(() => {
    const shadowMap = shadowGenerator.getShadowMap();
    if (shadowMap) shadowMap.refreshRate = 0;
});

engine.runRenderLoop(() => scene.render());
window.addEventListener("resize", () => engine.resize());
