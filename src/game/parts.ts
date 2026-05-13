import { MeshBuilder, Vector3, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, Mesh } from "@babylonjs/core";
import { scene, shadowGenerator } from "./init";

// ==========================================
// 🔧 PARTS.TS : GESTION DES PIÈCES DU VAISSEAU
// Ce fichier s'occupe de la création 3D des pièces 
// de réparation (Moteur, Ailes, Réservoir) et de leur physique.
// ==========================================

export interface GamePart {
    mesh: Mesh;
    agg: PhysicsAggregate;
    type: string;
    picked: boolean;
    fixed: boolean;
}

export const parts: GamePart[] = [];



const armorMat = new StandardMaterial("armorMat", scene);
armorMat.diffuseColor = new Color3(0.5, 0.5, 0.55); // Même que le vaisseau
armorMat.specularPower = 32;

const darkMat = new StandardMaterial("darkMat", scene);
darkMat.diffuseColor = new Color3(0.1, 0.1, 0.1);

const pipeMat = new StandardMaterial("pipeMat", scene);
pipeMat.diffuseColor = new Color3(0.8, 0.1, 0.1); // Rouge câbles

const glowMat = new StandardMaterial("glowMat", scene);
glowMat.emissiveColor = new Color3(1, 0.3, 0);


// 2. FONCTION DE GÉNÉRATION DES PIÈCES
// Cette fonction crée le mesh visuel selon le "type" demandé (Engine, Wing, FuelTank)
const spawnIndustrialPart = (pos: Vector3, type: string) => {
    let mesh: Mesh;
    if (type === "Engine") {
        // Moteur Triple Tuyère
        mesh = MeshBuilder.CreateBox("Engine", { width: 1.2, height: 1.2, depth: 1.2 }, scene);
        for (let i = 0; i < 3; i++) {
            const nozzle = MeshBuilder.CreateCylinder("n", { height: 0.5, diameter: 0.4 }, scene);
            nozzle.parent = mesh; nozzle.position.y = -0.6;
            nozzle.position.x = (i - 1) * 0.4; nozzle.material = darkMat;
            const g = MeshBuilder.CreateSphere("g", { diameter: 0.2 }, scene);
            g.parent = nozzle; g.position.y = -0.2; g.material = glowMat;
        }
    } else if (type === "Wing") {
        // Aile Blindée avec boulons émissifs
        mesh = MeshBuilder.CreateBox("Wing", { width: 2.2, height: 0.4, depth: 1.2 }, scene);
        for (let i = 0; i < 4; i++) {
            const bolt = MeshBuilder.CreateBox("bolt", { size: 0.15 }, scene);
            bolt.parent = mesh; bolt.material = glowMat; // On utilise glowMat pour les repérer
            bolt.position = new Vector3((i % 2 === 0 ? 0.8 : -0.8), 0.2, (i < 2 ? 0.4 : -0.4));
        }
    } else {
        // Réservoir avec Tuyaux
        mesh = MeshBuilder.CreateCylinder("FuelTank", { height: 1.5, diameter: 1 }, scene);
        const pipe = MeshBuilder.CreateCylinder("pipe", { height: 1.6, diameter: 0.1 }, scene);
        pipe.parent = mesh; pipe.position.x = 0.4; pipe.material = pipeMat;
        const pipe2 = MeshBuilder.CreateCylinder("pipe2", { height: 1.6, diameter: 0.1 }, scene);
        pipe2.parent = mesh; pipe2.position.x = -0.4; pipe2.material = pipeMat;
    }
    
    mesh.position = pos.add(new Vector3(0, 1, 0));
    mesh.material = armorMat;
    shadowGenerator.addShadowCaster(mesh);
    const agg = new PhysicsAggregate(mesh, PhysicsShapeType.BOX, { mass: 5 }, scene);
    parts.push({ mesh, agg, type, picked: false, fixed: false });
};

// 3. INITIALISATION
// Appelée au démarrage pour placer les 4 pièces sur la carte
export const initParts = () => {
    spawnIndustrialPart(new Vector3(50, 0.75, 25), "Engine");      // Est
    spawnIndustrialPart(new Vector3(-10, 0.75, 50), "Wing");      // Nord
    spawnIndustrialPart(new Vector3(-50, 0.75, -10), "Wing");     // Ouest
    spawnIndustrialPart(new Vector3(10, 0.75, -50), "FuelTank");   // Sud
};

initParts();
