import { MeshBuilder, Vector3, Color3, StandardMaterial } from "@babylonjs/core";
import { scene } from "./init.ts";

// Fonction utilitaire pour créer un cube coloré
const createColoredBox = (name: string, size: number, position: Vector3, color: Color3) => {
    const box = MeshBuilder.CreateBox(name, { size }, scene);
    box.position = position;
    const material = new StandardMaterial(`M_${name}`, scene);
    material.diffuseColor = color;
    box.material = material;
    return box;
};

// Cube central
export const base = createColoredBox("base", 1, Vector3.Zero(), new Color3(0.2, 0.2, 0.2));
base.material!.alpha = 0.8;

// Sol (Box pour une meilleure collision physique)
export const ground = MeshBuilder.CreateBox("ground", { width: 10, height: 0.5, depth: 10 }, scene);
ground.position = new Vector3(0, -3, 0);
const groundMat = new StandardMaterial("M_ground", scene);
groundMat.diffuseColor = new Color3(0.4, 0.6, 0.2);
ground.material = groundMat;

// Petits Cubes
export const cube1 = createColoredBox("cube1", 0.2, new Vector3(1, 0, 0), new Color3(1, 0, 0));
export const cube2 = createColoredBox("cube2", 0.2, new Vector3(0, 1, 0), new Color3(0, 1, 0));
export const cube3 = createColoredBox("cube3", 0.2, new Vector3(0, 0, 1), new Color3(0, 0, 1));