import { MeshBuilder, Vector3, PhysicsAggregate, PhysicsShapeType, HavokPlugin, StandardMaterial, Color3 } from "@babylonjs/core";
import HavokPhysics from "@babylonjs/havok";
import { scene } from "./init.ts";

// Physics Initialization
const havok = await HavokPhysics({
    locateFile: () => "/HavokPhysics.wasm",
});
scene.enablePhysics(new Vector3(0, -9.81, 0), new HavokPlugin(true, havok));


// Crée une grille de 6x3 cubes statiques
export const createGrid = (cols: number, rows: number) => {
    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            const cube = MeshBuilder.CreateBox(`cube_${i}_${j}`, { size: 0.2 }, scene);
            cube.position = new Vector3(i * 0.25, 0, j * -0.25);
            const material = new StandardMaterial(`M_${i}_${j}`, scene);
            material.diffuseColor = new Color3(0.4, 0.6, 0.2);
            cube.material = material;
            new PhysicsAggregate(cube, PhysicsShapeType.BOX, { mass: 0, restitution: 0.8, friction: 0.6 }, scene);
        }
    }
}
createGrid(6, 3);


// Capsule
export const capsule = MeshBuilder.CreateCapsule("capsule", { radius: 0.08, height: 0.4 }, scene)
const M_capsule = new StandardMaterial("M_capsule", scene);
M_capsule.diffuseColor = new Color3(0.2, 0.2, 0.8);
capsule.material = M_capsule;
capsule.position = new Vector3(0, 1, -0.25);
capsule.rotation = new Vector3(0, 0, -0.2); // Légère inclinaison pour forcer la chute sur le côté
// Capsule dynamique : tombe et rebondit
new PhysicsAggregate(capsule, PhysicsShapeType.CAPSULE, { mass: 1, restitution: 1, friction: 0.6 }, scene);