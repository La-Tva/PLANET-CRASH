import { MeshBuilder, Vector3, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, Mesh, Ray, Quaternion, ParticleSystem, Texture, Color4 } from "@babylonjs/core";
import { scene, shadowGenerator } from "./init";
import { gameState } from "./state";

// MATÉRIAUX AUTHENTIQUES
const suitMat = new StandardMaterial("suitMat", scene);
suitMat.diffuseColor = new Color3(1, 1, 1); // Blanc pur
const visorMat = new StandardMaterial("visorMat", scene);
visorMat.emissiveColor = new Color3(1, 0.7, 0); // DORÉ INTENSE
visorMat.specularPower = 128;
const techMat = new StandardMaterial("techMat", scene);
techMat.diffuseColor = new Color3(0.2, 0.2, 0.2);
const tubeMat = new StandardMaterial("tubeMat", scene);
tubeMat.diffuseColor = new Color3(0.8, 0.8, 0.8);

export const setPlayerColor = (colorHex: string) => {
    suitMat.diffuseColor = Color3.FromHexString(colorHex);
};

// CORPS PRINCIPAL (Combinaison pressurisée)
export const player = MeshBuilder.CreateCapsule("player", { height: 2, radius: 0.6 }, scene);
player.position = new Vector3(5, 5, 5);
player.material = suitMat;
shadowGenerator.addShadowCaster(player);

// --- DESIGN ASTRONAUTE CLASSIQUE ---

// Casque Large
const collar = MeshBuilder.CreateCylinder("collar", { height: 0.2, diameter: 0.85 }, scene);
collar.parent = player; collar.position.y = 0.5; collar.material = techMat;

const head = MeshBuilder.CreateSphere("head", { diameter: 0.95 }, scene);
head.parent = player; head.position.y = 0.75; head.material = suitMat;

// Visière Dorée Iconique
const visor = MeshBuilder.CreateSphere("visor", { diameter: 0.75 }, scene);
visor.parent = head; visor.position.z = 0.2; visor.scaling.y = 0.65; visor.material = visorMat;

// Backpack Massif (PLSS)
const pack = MeshBuilder.CreateBox("backpack", { width: 1.0, height: 1.4, depth: 0.7 }, scene);
pack.parent = player; pack.position.z = -0.55; pack.material = suitMat;
const packDetail = MeshBuilder.CreateBox("packDetail", { width: 0.8, height: 0.5, depth: 0.2 }, scene);
packDetail.parent = pack; packDetail.position = new Vector3(0, 0.3, -0.4); packDetail.material = techMat;

// Tuyaux d'Oxygène
for (let i = 0; i < 2; i++) {
    const tube = MeshBuilder.CreateCylinder("tube", { height: 0.8, diameter: 0.08 }, scene);
    tube.parent = player; 
    tube.position = new Vector3(0.4 * (i === 0 ? 1 : -1), 0.1, 0.3);
    tube.rotation.x = 1.2; tube.material = tubeMat;
}

// Plastron de Contrôle (Boutons de poitrine)
const chestBox = MeshBuilder.CreateBox("chestBox", { width: 0.5, height: 0.4, depth: 0.2 }, scene);
chestBox.parent = player; chestBox.position = new Vector3(0, 0.2, 0.5); chestBox.material = techMat;

// Gants & Bottes Massives
const bootL = MeshBuilder.CreateBox("bootL", { width: 0.4, height: 0.3, depth: 0.6 }, scene);
bootL.parent = player; bootL.position = new Vector3(-0.3, -0.9, 0.2); bootL.material = suitMat;
const bootR = MeshBuilder.CreateBox("bootR", { width: 0.4, height: 0.3, depth: 0.6 }, scene);
bootR.parent = player; bootR.position = new Vector3(0.3, -0.9, 0.2); bootR.material = suitMat;

// Tuyères du Jetpack
const nozzleL = MeshBuilder.CreateCylinder("nL", { height: 0.3, diameter: 0.25 }, scene);
nozzleL.parent = pack; nozzleL.position = new Vector3(-0.35, -0.7, -0.2); nozzleL.material = techMat;
const nozzleR = MeshBuilder.CreateCylinder("nR", { height: 0.3, diameter: 0.25 }, scene);
nozzleR.parent = pack; nozzleR.position = new Vector3(0.35, -0.7, -0.2); nozzleR.material = techMat;

// PARTICULES BOOST
export const boostParticles = new ParticleSystem("boost", 500, scene);
boostParticles.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
boostParticles.emitter = pack;
boostParticles.minEmitBox = new Vector3(-0.4, -0.9, -0.3);
boostParticles.maxEmitBox = new Vector3(0.4, -0.9, -0.1);
boostParticles.color1 = new Color4(1, 0.8, 0.4, 1); // Flammes plus chaudes
boostParticles.color2 = new Color4(1, 0.4, 0, 1);
boostParticles.direction1 = new Vector3(0, -1, 0);
boostParticles.minSize = 0.1; boostParticles.maxSize = 0.5;
boostParticles.emitRate = 0; boostParticles.start();

// PHYSIQUE
export const playerAgg = new PhysicsAggregate(player, PhysicsShapeType.CAPSULE, { mass: 1, friction: 0.5, restitution: 0 }, scene);
playerAgg.body.setMassProperties({ inertia: new Vector3(0, 0, 0) });

export let boostFuel = 100;
const maxBoost = 100;

const isGrounded = () => {
    const ray = new Ray(player.position, new Vector3(0, -1, 0), 1.2);
    const hit = scene.pickWithRay(ray, (m) => m.name !== "player" && !m.name.includes("head") && !m.name.includes("visor") && !m.name.includes("pack") && !m.name.includes("tube"));
    return hit?.hit;
};

export const updatePlayer = (inputMap: any) => {
    if (gameState.isGameFinished) return;
    const move = new Vector3(0, 0, 0);
    let speed = 8;
    const currentVel = playerAgg.body.getLinearVelocity();
    if (inputMap["shift"] && boostFuel > 0) {
        speed = 18; playerAgg.body.applyImpulse(new Vector3(0, 0.4, 0), player.position);
        boostFuel -= 1.5; boostParticles.emitRate = 300;
    } else {
        boostParticles.emitRate = 0;
        if (boostFuel < maxBoost) boostFuel += 0.5;
    }
    if (inputMap["z"] || inputMap["w"]) move.z = 1;
    if (inputMap["s"]) move.z = -1;
    if (inputMap["q"] || inputMap["a"]) move.x = -1;
    if (inputMap["d"]) move.x = 1;
    const camDir = scene.activeCamera!.getForwardRay().direction;
    const rightDir = Vector3.Cross(Vector3.Up(), camDir).normalize();
    const forwardDir = Vector3.Cross(rightDir, Vector3.Up()).normalize();
    const finalMove = forwardDir.scale(move.z).add(rightDir.scale(move.x)).normalize().scale(speed);
    if (inputMap[" "] && isGrounded()) {
        playerAgg.body.setLinearVelocity(new Vector3(currentVel.x, 8, currentVel.z));
    }
    playerAgg.body.setLinearVelocity(new Vector3(finalMove.x, playerAgg.body.getLinearVelocity().y, finalMove.z));
    if (finalMove.length() > 0.1) {
        const targetRotation = Math.atan2(finalMove.x, finalMove.z);
        player.rotationQuaternion = Quaternion.RotationYawPitchRoll(targetRotation, 0, 0);
    }
};
