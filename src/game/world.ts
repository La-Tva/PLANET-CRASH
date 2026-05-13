import { MeshBuilder, Vector3, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, Mesh } from "@babylonjs/core";
import { scene, shadowGenerator } from "./init";

// ==========================================
// 🌍 WORLD.TS : GESTION DE L'ENVIRONNEMENT
// Ce fichier génère tout le décor (sol, planètes, astéroïdes) 
// et la structure de base du vaisseau. Il gère aussi les matériaux.
// ==========================================

// 1. DÉFINITION DES MATÉRIAUX (Couleurs et Textures)
const groundMat = new StandardMaterial("groundMat", scene);
groundMat.diffuseColor = new Color3(0.35, 0.22, 0.12); // Couleur terre battue

const shipMat = new StandardMaterial("shipMat", scene);
shipMat.diffuseColor = new Color3(0.5, 0.5, 0.55); // Gris métallisé

const darkMat = new StandardMaterial("darkMat", scene);
darkMat.diffuseColor = new Color3(0.1, 0.1, 0.1);

const reactorGlow = new StandardMaterial("reactorGlow", scene);
reactorGlow.emissiveColor = new Color3(1, 0.3, 0); // Orange brillant

const glassMat = new StandardMaterial("glassMat", scene);
glassMat.diffuseColor = new Color3(0, 0.5, 1); 
glassMat.alpha = 0.4; // Transparence pour le cockpit

const rockMat = new StandardMaterial("rockMat", scene);
rockMat.diffuseColor = new Color3(0.2, 0.18, 0.15);

const nebMat = new StandardMaterial("nebMat", scene);
nebMat.emissiveColor = new Color3(0.1, 0, 0.2); nebMat.alpha = 0.1;

// OPTIMISATION : GEL DES MATÉRIAUX (Améliore les performances de rendu)
[groundMat, shipMat, darkMat, reactorGlow, glassMat, rockMat, nebMat].forEach(m => m.freeze());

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


// 3. DÉCOR ORGANIQUE DÉTERMINISTE (Génération procédurale fixe)
// On utilise un générateur "pseudo-aléatoire" avec une 'seed' (graine) fixe
// Cela garantit que la carte sera EXACTEMENT la même à chaque partie (important pour une soutenance)
let seed = 42;
const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
};

for (let i = 0; i < 20; i++) {
    const angle = (i * Math.PI * 2) / 20;
    const radius = 75;
    const cliff = MeshBuilder.CreateBox(`cliff_${i}`, { width: 30, height: 40 + random() * 40, depth: 30 }, scene);
    cliff.position = new Vector3(Math.cos(angle) * radius, 15, Math.sin(angle) * radius);
    cliff.lookAt(Vector3.Zero()); cliff.material = rockMat;
    cliff.freezeWorldMatrix(); cliff.doNotSyncBoundingInfo = true;
    new PhysicsAggregate(cliff, PhysicsShapeType.BOX, { mass: 0 }, scene);
}

for (let i = 0; i < 50; i++) {
    const r = MeshBuilder.CreatePolyhedron("debris", { type: 1, size: 1 + random() * 4 }, scene);
    const dist = 15 + random() * 55; const angle = random() * Math.PI * 2;
    r.position = new Vector3(Math.cos(angle) * dist, 0.5, Math.sin(angle) * dist);
    r.rotation = new Vector3(random(), random(), random());
    r.material = rockMat;
    r.freezeWorldMatrix(); r.doNotSyncBoundingInfo = true;
    new PhysicsAggregate(r, PhysicsShapeType.CONVEX_HULL, { mass: 0 }, scene);
}


// 4. VAISSEAU SIMPLIFIÉ (Le but du jeu)
// Le vaisseau est une capsule avec un cockpit. Il n'est pas "gelé" car il doit pouvoir bouger.
export const shipCore = MeshBuilder.CreateCapsule("shipCore", { height: 8, radius: 2 }, scene);
shipCore.position = new Vector3(0, 4, 0); shipCore.rotation.z = 0.4;
shipCore.material = shipMat; shadowGenerator.addShadowCaster(shipCore);
new PhysicsAggregate(shipCore, PhysicsShapeType.CAPSULE, { mass: 0 }, scene);

// Cockpit simple pour indiquer l'avant
const glass = MeshBuilder.CreateSphere("glass", { diameter: 2 }, scene);
glass.parent = shipCore; glass.position = new Vector3(0, 2, 1.5); glass.material = glassMat;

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
