import { MeshBuilder, Vector3, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, Mesh, ParticleSystem, Texture, Color4 } from "@babylonjs/core";
import { scene, shadowGenerator } from "./init";

// MATÉRIAUX
const groundMat = new StandardMaterial("groundMat", scene);
groundMat.diffuseColor = new Color3(0.35, 0.22, 0.12);

const shipMat = new StandardMaterial("shipMat", scene);
shipMat.diffuseColor = new Color3(0.5, 0.5, 0.55);

const darkMat = new StandardMaterial("darkMat", scene);
darkMat.diffuseColor = new Color3(0.1, 0.1, 0.1);

const reactorGlow = new StandardMaterial("reactorGlow", scene);
reactorGlow.emissiveColor = new Color3(1, 0.3, 0);

const glassMat = new StandardMaterial("glassMat", scene);
glassMat.diffuseColor = new Color3(0, 0.5, 1); glassMat.alpha = 0.4;

const rockMat = new StandardMaterial("rockMat", scene);
rockMat.diffuseColor = new Color3(0.2, 0.18, 0.15);

const crystalMat = new StandardMaterial("crystalMat", scene);
crystalMat.emissiveColor = new Color3(0, 0.8, 1);

const nebMat = new StandardMaterial("nebMat", scene);
nebMat.emissiveColor = new Color3(0.1, 0, 0.2); nebMat.alpha = 0.1;

// OPTIMISATION : GEL DES MATÉRIAUX
[groundMat, shipMat, darkMat, reactorGlow, glassMat, rockMat, crystalMat, nebMat].forEach(m => m.freeze());

// SOL
export const ground = MeshBuilder.CreateBox("ground", { width: 160, height: 1, depth: 160 }, scene);
ground.position.y = -0.5; ground.material = groundMat;
ground.freezeWorldMatrix(); ground.doNotSyncBoundingInfo = true;
new PhysicsAggregate(ground, PhysicsShapeType.BOX, { mass: 0 }, scene);

// CIEL & ÉTOILES
const sky = MeshBuilder.CreateSphere("sky", { diameter: 400, sideOrientation: Mesh.BACKSIDE }, scene);
const skyMat = new StandardMaterial("skyMat", scene);
skyMat.emissiveColor = new Color3(0.005, 0.005, 0.02); skyMat.disableLighting = true;
skyMat.freeze();
sky.material = skyMat;
sky.freezeWorldMatrix(); sky.doNotSyncBoundingInfo = true;

const stars = new ParticleSystem("stars", 3000, scene);
stars.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
stars.emitter = Vector3.Zero();
stars.minEmitBox = new Vector3(-180, 20, -180); stars.maxEmitBox = new Vector3(180, 150, 180);
stars.emitRate = 600; stars.start();

// GÉANTE AUX ANNEAUX
const bigPlanet = MeshBuilder.CreateSphere("bigPlanet", { diameter: 25 }, scene);
bigPlanet.position = new Vector3(-60, 80, -80);
const planetMat = new StandardMaterial("pMat", scene); planetMat.emissiveColor = new Color3(0.1, 0.2, 0.5);
bigPlanet.material = planetMat;
const rings = MeshBuilder.CreateTorus("rings", { diameter: 50, thickness: 3 }, scene);
rings.parent = bigPlanet; rings.scaling.y = 0.02; rings.rotation.x = 0.5;
const rMat = new StandardMaterial("rMat", scene); rMat.emissiveColor = new Color3(0.2, 0.3, 0.6); rMat.alpha = 0.4;
rings.material = rMat;

// DÉCOR ORGANIQUE
for (let i = 0; i < 20; i++) {
    const angle = (i * Math.PI * 2) / 20;
    const radius = 75;
    const cliff = MeshBuilder.CreateBox(`cliff_${i}`, { width: 30, height: 40 + Math.random() * 40, depth: 30 }, scene);
    cliff.position = new Vector3(Math.cos(angle) * radius, 15, Math.sin(angle) * radius);
    cliff.lookAt(Vector3.Zero()); cliff.material = rockMat;
    cliff.freezeWorldMatrix(); cliff.doNotSyncBoundingInfo = true;
    new PhysicsAggregate(cliff, PhysicsShapeType.BOX, { mass: 0 }, scene);
}

for (let i = 0; i < 50; i++) {
    const r = MeshBuilder.CreatePolyhedron("debris", { type: 1, size: 1 + Math.random() * 4 }, scene);
    const dist = 15 + Math.random() * 55; const angle = Math.random() * Math.PI * 2;
    r.position = new Vector3(Math.cos(angle) * dist, 0.5, Math.sin(angle) * dist);
    r.rotation = new Vector3(Math.random(), Math.random(), Math.random());
    r.material = rockMat;
    r.freezeWorldMatrix(); r.doNotSyncBoundingInfo = true;
    new PhysicsAggregate(r, PhysicsShapeType.CONVEX_HULL, { mass: 0 }, scene);
}

for (let i = 0; i < 20; i++) {
    const crys = MeshBuilder.CreatePolyhedron("crystal", { type: 4, size: 1.5 + Math.random() * 2 }, scene);
    const angle = Math.random() * Math.PI * 2;
    const dist = 10 + Math.random() * 50;
    crys.position = new Vector3(Math.cos(angle) * dist, 1, Math.sin(angle) * dist);
    crys.rotation = new Vector3(Math.random() * 0.4, angle, Math.random() * 0.4);
    crys.material = crystalMat;
    crys.scaling.y = 2 + Math.random() * 2;
    crys.freezeWorldMatrix(); crys.doNotSyncBoundingInfo = true;
    new PhysicsAggregate(crys, PhysicsShapeType.BOX, { mass: 0 }, scene);
}

// VAISSEAU ULTRA-DÉTAILLÉ (INDUSTRIAL)
export const shipCore = MeshBuilder.CreateBox("shipCore", { width: 3.5, height: 8, depth: 3.5 }, scene);
shipCore.position = new Vector3(0, 4, 0); shipCore.rotation.z = 0.4;
shipCore.material = shipMat; shadowGenerator.addShadowCaster(shipCore);
// shipCore n'est PAS gelé car il doit bouger (crash/décollage)
new PhysicsAggregate(shipCore, PhysicsShapeType.BOX, { mass: 0 }, scene);

for (let i = 0; i < 6; i++) {
    const plate = MeshBuilder.CreateBox("plate", { width: 4, height: 0.8, depth: 0.2 }, scene);
    plate.parent = shipCore; plate.position = new Vector3(0, -2 + i * 1, 1.8); plate.material = shipMat;
}

const coreLight = MeshBuilder.CreateCylinder("coreLight", { height: 6, diameter: 2 }, scene);
coreLight.parent = shipCore; coreLight.material = reactorGlow;
coreLight.scaling.x = 0.8; coreLight.scaling.z = 0.8;

for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI * 2) / 4;
    const nacelle = MeshBuilder.CreateCylinder(`nacelle${i}`, { height: 4, diameter: 1.5 }, scene);
    nacelle.parent = shipCore; nacelle.position = new Vector3(Math.cos(angle) * 2.5, -1, Math.sin(angle) * 2.5);
    nacelle.material = darkMat;
}

const cockpitBase = MeshBuilder.CreateBox("cockpitBase", { width: 2, height: 2, depth: 2 }, scene);
cockpitBase.parent = shipCore; cockpitBase.position = new Vector3(0, 3, 1.2); cockpitBase.material = darkMat;
const glass = MeshBuilder.CreateBox("glass", { width: 1.8, height: 1.8, depth: 0.5 }, scene);
glass.parent = cockpitBase; glass.position.z = 1; glass.material = glassMat;

// SLOTS DE RÉPARATION ALIGNÉS SUR LES NACELLES
export const holes = [
    { name: "EngineSlot", pos: new Vector3(0, -4, 0), type: "Engine" },   // Centre bas
    { name: "WingLSlot", pos: new Vector3(-2.5, -2, 0), type: "Wing" },  // Nacelle Gauche
    { name: "WingRSlot", pos: new Vector3(2.5, -2, 0), type: "Wing" },   // Nacelle Droite
    { name: "FuelSlot", pos: new Vector3(0, -2, -2.5), type: "FuelTank" }, // Nacelle Arrière
];

const hMat = new StandardMaterial("hMat", scene); hMat.emissiveColor = new Color3(1, 0.5, 0); hMat.alpha = 0.2;
holes.forEach(h => {
    const mesh = MeshBuilder.CreateBox(h.name, { size: 1.6 }, scene);
    mesh.parent = shipCore; mesh.position = h.pos; mesh.material = hMat;
    mesh.isVisible = false; mesh.isPickable = false;
    const arrow = MeshBuilder.CreateCylinder(h.name + "Arrow", { height: 2, diameterTop: 0, diameterBottom: 1.2 }, scene);
    arrow.parent = mesh; arrow.position.y = 4; arrow.rotation.x = Math.PI; 
    const aMat = new StandardMaterial("aMat", scene); aMat.emissiveColor = new Color3(1, 0.5, 0); aMat.alpha = 0.6;
    arrow.material = aMat; arrow.isVisible = false;
});
